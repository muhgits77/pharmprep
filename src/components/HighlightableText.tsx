import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2 } from "lucide-react";
import HighlightColorPicker from "./HighlightColorPicker";
import { useHighlights, getHighlightStyle, type Highlight } from "@/hooks/useHighlights";
import { useAuth } from "@/contexts/AuthContext";

interface HighlightableTextProps {
  text: string;
  contentType: string;
  contentId: string;
  className?: string;
  onAddNote?: (highlightId: string, text: string) => void;
}

const HighlightableText = ({ text, contentType, contentId, className = "", onAddNote }: HighlightableTextProps) => {
  const { user } = useAuth();
  const { highlights, addHighlight, removeHighlight } = useHighlights(contentType, contentId);
  const [pickerPos, setPickerPos] = useState<{ x: number; y: number } | null>(null);
  const [selectedText, setSelectedText] = useState("");
  const [activeHighlight, setActiveHighlight] = useState<Highlight | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseUp = useCallback(() => {
    if (!user) return;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.toString().trim()) {
      return;
    }
    const selText = selection.toString().trim();
    if (selText.length < 2) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    setSelectedText(selText);
    setPickerPos({ x: rect.left + rect.width / 2 - 100, y: rect.top });
  }, [user]);

  const handleSelectColor = async (color: string) => {
    if (!selectedText) return;
    const highlight = await addHighlight(selectedText, color);
    setPickerPos(null);
    setSelectedText("");
    window.getSelection()?.removeAllRanges();
    if (highlight && onAddNote) {
      // Will be called from the picker's note button
    }
  };

  const handleAddNoteFromPicker = async () => {
    if (!selectedText) return;
    const highlight = await addHighlight(selectedText, "yellow");
    setPickerPos(null);
    setSelectedText("");
    window.getSelection()?.removeAllRanges();
    if (highlight && onAddNote) {
      onAddNote(highlight.id, highlight.highlighted_text);
    }
  };

  const handleHighlightClick = (highlight: Highlight, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveHighlight(highlight);
  };

  // Build rendered text with highlights applied
  const renderHighlightedText = () => {
    if (!highlights.length) return text;

    // Sort highlights by their position in the text (first occurrence)
    const sorted = highlights
      .map((h) => ({
        ...h,
        index: text.toLowerCase().indexOf(h.highlighted_text.toLowerCase()),
      }))
      .filter((h) => h.index !== -1)
      .sort((a, b) => a.index - b.index);

    if (!sorted.length) return text;

    const parts: React.ReactNode[] = [];
    let lastEnd = 0;

    sorted.forEach((h, i) => {
      if (h.index < lastEnd) return; // skip overlapping
      if (h.index > lastEnd) {
        parts.push(text.slice(lastEnd, h.index));
      }
      parts.push(
        <span
          key={h.id}
          style={getHighlightStyle(h.color)}
          onClick={(e) => handleHighlightClick(h, e)}
          className="relative cursor-pointer transition-opacity hover:opacity-80"
        >
          {text.slice(h.index, h.index + h.highlighted_text.length)}
        </span>
      );
      lastEnd = h.index + h.highlighted_text.length;
    });

    if (lastEnd < text.length) {
      parts.push(text.slice(lastEnd));
    }

    return parts;
  };

  return (
    <div className="relative" ref={containerRef}>
      <div
        className={`select-text ${className}`}
        onMouseUp={handleMouseUp}
        onTouchEnd={handleMouseUp}
      >
        {renderHighlightedText()}
      </div>

      <HighlightColorPicker
        show={!!pickerPos}
        position={pickerPos || { x: 0, y: 0 }}
        onSelectColor={handleSelectColor}
        onAddNote={onAddNote ? handleAddNoteFromPicker : undefined}
        onClose={() => { setPickerPos(null); setSelectedText(""); }}
      />

      {/* Highlight context menu (remove) */}
      <AnimatePresence>
        {activeHighlight && (
          <>
            <div className="fixed inset-0 z-[99]" onClick={() => setActiveHighlight(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed z-[100] bg-card border border-border rounded-xl shadow-elevated p-2 flex items-center gap-2"
              style={{
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
              }}
            >
              <span className="text-xs font-display font-bold text-foreground px-2 truncate max-w-[150px]">
                "{activeHighlight.highlighted_text}"
              </span>
              <button
                onClick={() => {
                  removeHighlight(activeHighlight.id);
                  setActiveHighlight(null);
                }}
                className="flex items-center gap-1 px-3 py-1.5 bg-destructive/10 text-destructive rounded-lg text-xs font-display font-bold hover:bg-destructive/20 transition-colors"
              >
                <Trash2 className="w-3 h-3" /> Remove
              </button>
              {onAddNote && (
                <button
                  onClick={() => {
                    onAddNote(activeHighlight.id, activeHighlight.highlighted_text);
                    setActiveHighlight(null);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-xs font-display font-bold hover:bg-primary/20 transition-colors"
                >
                  Add Note
                </button>
              )}
              <button
                onClick={() => setActiveHighlight(null)}
                className="px-2 py-1.5 text-muted-foreground text-xs font-bold"
              >
                Close
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HighlightableText;
