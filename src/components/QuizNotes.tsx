import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { StickyNote, Save, Highlighter, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface QuizNotesProps {
  questionId: string;
  explanationText: string;
}

const QuizNotes = ({ questionId, explanationText }: QuizNotesProps) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [highlightedText, setHighlightedText] = useState("");
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
  const [localNotes, setLocalNotes] = useState<Record<string, { note: string; highlight: string }>>({});

  // Load from localStorage + cloud
  useEffect(() => {
    const stored = localStorage.getItem("quiz_notes");
    if (stored) {
      const parsed = JSON.parse(stored);
      setLocalNotes(parsed);
      if (parsed[questionId]) {
        setNoteText(parsed[questionId].note || "");
        setHighlightedText(parsed[questionId].highlight || "");
      }
    }

    if (user) {
      supabase
        .from("quiz_notes")
        .select("*")
        .eq("user_id", user.id)
        .eq("question_id", questionId)
        .maybeSingle()
        .then(({ data }) => {
          if (data) {
            setNoteText(data.note_text);
            setHighlightedText(data.highlighted_text || "");
            setSavedNoteId(data.id);
          }
        });
    }
  }, [questionId, user]);

  const handleSave = async () => {
    // Always save locally
    const updated = { ...localNotes, [questionId]: { note: noteText, highlight: highlightedText } };
    localStorage.setItem("quiz_notes", JSON.stringify(updated));
    setLocalNotes(updated);

    if (user) {
      if (savedNoteId) {
        await supabase.from("quiz_notes").update({
          note_text: noteText,
          highlighted_text: highlightedText || null,
        }).eq("id", savedNoteId);
      } else {
        const { data } = await supabase.from("quiz_notes").insert({
          user_id: user.id,
          question_id: questionId,
          note_text: noteText,
          highlighted_text: highlightedText || null,
        }).select().single();
        if (data) setSavedNoteId(data.id);
      }
    }
    toast({ title: "Note saved! 📝" });
  };

  const handleHighlightSelection = () => {
    const selection = window.getSelection()?.toString();
    if (selection && selection.trim()) {
      setHighlightedText(selection.trim());
    }
  };

  // Render explanation with highlighted text
  const renderExplanation = (text: string) => {
    if (!highlightedText) return text;
    const idx = text.toLowerCase().indexOf(highlightedText.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark className="bg-sunshine/40 text-foreground rounded px-0.5">{text.slice(idx, idx + highlightedText.length)}</mark>
        {text.slice(idx + highlightedText.length)}
      </>
    );
  };

  return (
    <div className="mt-2">
      <div className="flex gap-2">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1 text-xs font-display font-bold text-primary hover:text-primary/80 transition-colors"
        >
          <StickyNote className="w-3.5 h-3.5" />
          {noteText ? "View Note" : "Add Note"}
        </button>
        <button
          onClick={handleHighlightSelection}
          className="flex items-center gap-1 text-xs font-display font-bold text-sunshine hover:text-sunshine/80 transition-colors"
          title="Select text above, then click to highlight"
        >
          <Highlighter className="w-3.5 h-3.5" />
          Highlight
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2 space-y-2"
          >
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Jot down your thoughts..."
              rows={3}
              className="w-full bg-background rounded-xl px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary resize-none border border-border"
            />
            <div className="flex gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                className="flex items-center gap-1 px-3 py-1.5 gradient-primary text-primary-foreground rounded-lg text-xs font-display font-bold"
              >
                <Save className="w-3 h-3" /> Save
              </motion.button>
              <button
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-1 px-3 py-1.5 bg-muted text-muted-foreground rounded-lg text-xs font-display font-bold"
              >
                <X className="w-3 h-3" /> Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export { QuizNotes, type QuizNotesProps };
export default QuizNotes;
