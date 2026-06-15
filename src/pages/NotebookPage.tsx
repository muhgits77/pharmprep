import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, Search, Tag, Trash2, Edit3, Save, X, BookOpen, Link2, StickyNote } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  linked_content_type: string | null;
  linked_content_id: string | null;
  highlight_id: string | null;
  created_at: string;
  updated_at: string;
}

const TAG_SUGGESTIONS = ["Laws", "Drugs", "Math", "Pharmacology", "Side Effects", "Interactions", "Dosage", "PTCE", "State Law", "Federal Law"];

const NotebookPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [editing, setEditing] = useState<Note | null>(null);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newTags, setNewTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    if (!user) return;
    supabase
      .from("user_notes")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .then(({ data }) => {
        if (data) setNotes(data as Note[]);
      });
  }, [user]);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    notes.forEach((n) => n.tags?.forEach((t) => tags.add(t)));
    return Array.from(tags);
  }, [notes]);

  const filtered = useMemo(() => {
    let result = notes;
    if (activeTag) result = result.filter((n) => n.tags?.includes(activeTag));
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }
    return result;
  }, [notes, search, activeTag]);

  const handleCreate = async () => {
    if (!user || !newTitle.trim()) return;
    const { data } = await supabase
      .from("user_notes")
      .insert({
        user_id: user.id,
        title: newTitle.trim(),
        content: newContent,
        tags: newTags,
      })
      .select()
      .single();
    if (data) {
      setNotes((prev) => [data as Note, ...prev]);
      toast({ title: "Note created! 📝" });
    }
    resetForm();
  };

  const handleUpdate = async () => {
    if (!editing) return;
    const { data } = await supabase
      .from("user_notes")
      .update({
        title: newTitle.trim(),
        content: newContent,
        tags: newTags,
      })
      .eq("id", editing.id)
      .select()
      .single();
    if (data) {
      setNotes((prev) => prev.map((n) => (n.id === editing.id ? (data as Note) : n)));
      toast({ title: "Note updated! ✅" });
    }
    resetForm();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("user_notes").delete().eq("id", id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
    toast({ title: "Note deleted" });
  };

  const resetForm = () => {
    setCreating(false);
    setEditing(null);
    setNewTitle("");
    setNewContent("");
    setNewTags([]);
    setTagInput("");
  };

  const startEdit = (note: Note) => {
    setEditing(note);
    setNewTitle(note.title);
    setNewContent(note.content);
    setNewTags(note.tags || []);
    setCreating(true);
  };

  const addTag = (tag: string) => {
    const t = tag.trim();
    if (t && !newTags.includes(t)) setNewTags((prev) => [...prev, t]);
    setTagInput("");
  };

  const removeTag = (tag: string) => setNewTags((prev) => prev.filter((t) => t !== tag));

  if (!user) {
    return (
      <div className="pb-8">
        <header className="px-5 pt-6 pb-4 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="p-2 rounded-xl bg-muted text-muted-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-black text-xl text-foreground">My Notebook</h1>
        </header>
        <div className="px-5 text-center py-16">
          <BookOpen className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <p className="font-display font-bold text-foreground mb-2">Sign in to use your Notebook</p>
          <p className="text-sm text-muted-foreground mb-4">Your notes and highlights are saved to your account.</p>
          <button onClick={() => navigate("/auth")} className="px-6 py-3 gradient-primary text-primary-foreground rounded-2xl font-display font-bold">
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-8">
      <header className="px-5 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => navigate("/")} className="p-2 rounded-xl bg-muted text-muted-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display font-black text-xl text-foreground flex-1">📓 My Notebook</h1>
        <span className="text-xs font-display font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">
          {notes.length} notes
        </span>
      </header>

      {/* Search */}
      <div className="px-5 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-2xl text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      {/* Tag filters */}
      {allTags.length > 0 && (
        <div className="px-5 mb-4 flex gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTag(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-display font-bold whitespace-nowrap transition-colors ${
              !activeTag ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              className={`px-3 py-1.5 rounded-full text-xs font-display font-bold whitespace-nowrap transition-colors flex items-center gap-1 ${
                activeTag === tag ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              <Tag className="w-3 h-3" /> {tag}
            </button>
          ))}
        </div>
      )}

      {/* Create/Edit form */}
      <div className="px-5 mb-4">
        {!creating ? (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setCreating(true)}
            className="w-full flex items-center justify-center gap-2 py-3 bg-card border-2 border-dashed border-border rounded-2xl text-muted-foreground font-display font-bold text-sm hover:border-primary/40 hover:text-primary transition-colors"
          >
            <Plus className="w-4 h-4" /> New Note
          </motion.button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border rounded-2xl p-4 shadow-card space-y-3"
          >
            <input
              type="text"
              placeholder="Note title..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-transparent text-foreground font-display font-bold text-lg outline-none placeholder:text-muted-foreground"
              autoFocus
            />
            <textarea
              placeholder="Write your thoughts..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              rows={5}
              className="w-full bg-muted rounded-xl px-3 py-2 text-sm font-body text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 resize-none border border-border"
            />

            {/* Tags */}
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {newTags.map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-display font-bold"
                  >
                    {tag}
                    <button onClick={() => removeTag(tag)} className="hover:text-destructive">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add tag..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag(tagInput);
                    }
                  }}
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground border-b border-border py-1"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {TAG_SUGGESTIONS.filter((t) => !newTags.includes(t)).slice(0, 6).map((tag) => (
                  <button
                    key={tag}
                    onClick={() => addTag(tag)}
                    className="px-2 py-0.5 text-[10px] font-display font-bold bg-muted text-muted-foreground rounded-full hover:bg-primary/10 hover:text-primary transition-colors"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={editing ? handleUpdate : handleCreate}
                disabled={!newTitle.trim()}
                className="flex items-center gap-1 px-4 py-2 gradient-primary text-primary-foreground rounded-xl text-sm font-display font-bold disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" /> {editing ? "Update" : "Save"}
              </motion.button>
              <button onClick={resetForm} className="px-4 py-2 bg-muted text-muted-foreground rounded-xl text-sm font-display font-bold">
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Notes list */}
      <div className="px-5 space-y-2">
        {filtered.map((note, i) => (
          <motion.div
            key={note.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.03, 0.3) }}
            className="bg-card border border-border rounded-2xl p-4 shadow-card"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-bold text-foreground truncate">{note.title}</h3>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2 font-body">{note.content || "No content"}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => startEdit(note)} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(note.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {note.tags?.map((tag) => (
                <span key={tag} className="text-[10px] font-display font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                  {tag}
                </span>
              ))}
              {note.linked_content_type && (
                <span className="text-[10px] font-display font-bold px-2 py-0.5 rounded-full bg-sky/10 text-sky flex items-center gap-0.5">
                  <Link2 className="w-2.5 h-2.5" /> {note.linked_content_type}: {note.linked_content_id}
                </span>
              )}
              <span className="text-[10px] text-muted-foreground ml-auto">
                {new Date(note.updated_at).toLocaleDateString()}
              </span>
            </div>
          </motion.div>
        ))}

        {filtered.length === 0 && notes.length > 0 && (
          <p className="text-center text-muted-foreground py-10 font-body">No notes match your search</p>
        )}

        {notes.length === 0 && (
          <div className="text-center py-16">
            <StickyNote className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <p className="font-display font-bold text-foreground mb-2">Your notebook is empty</p>
            <p className="text-sm text-muted-foreground">
              Create notes here or highlight text in Guides, Laws, and Drugs to add linked notes.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotebookPage;
