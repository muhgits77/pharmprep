import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Trash2, ChevronRight, Layers, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface CustomDeck {
  id: string;
  name: string;
  description: string | null;
  color: string;
  cardCount?: number;
}

interface CustomDeckManagerProps {
  onSelectDeck: (deckId: string, deckName: string) => void;
}

const DECK_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--coral))",
  "hsl(var(--sky))",
  "hsl(var(--lavender))",
  "hsl(var(--sunshine))",
  "hsl(var(--mint))",
];

const CustomDeckManager = ({ onSelectDeck }: CustomDeckManagerProps) => {
  const { user } = useAuth();
  const [decks, setDecks] = useState<CustomDeck[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [selectedColor, setSelectedColor] = useState(DECK_COLORS[0]);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    fetchDecks();
  }, [user]);

  const fetchDecks = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("custom_decks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) {
      const decksWithCounts = await Promise.all(
        data.map(async (deck) => {
          const { count } = await supabase
            .from("custom_cards")
            .select("*", { count: "exact", head: true })
            .eq("deck_id", deck.id);
          return { ...deck, cardCount: count || 0 };
        })
      );
      setDecks(decksWithCounts);
    }
  };

  const handleCreate = async () => {
    if (!user || !newName.trim()) return;
    const { error } = await supabase.from("custom_decks").insert({
      user_id: user.id,
      name: newName.trim(),
      description: newDescription.trim() || null,
      color: selectedColor,
    });
    if (error) {
      toast({ title: "Error", description: "Could not create deck", variant: "destructive" });
      return;
    }
    setNewName("");
    setNewDescription("");
    setShowCreate(false);
    fetchDecks();
    toast({ title: "Deck created! 🎴" });
  };

  const handleDelete = async (id: string) => {
    if (confirmDelete !== id) {
      setConfirmDelete(id);
      return;
    }
    await supabase.from("custom_cards").delete().eq("deck_id", id);
    await supabase.from("custom_decks").delete().eq("id", id);
    setDecks((prev) => prev.filter((d) => d.id !== id));
    setConfirmDelete(null);
    toast({ title: "Deck deleted" });
  };

  if (!user) {
    return (
      <div className="bg-card rounded-2xl p-6 text-center border border-border">
        <Layers className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">Sign in to create custom decks</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
          <Layers className="w-4 h-4 text-lavender" /> My Decks
        </h3>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => { setShowCreate(!showCreate); setConfirmDelete(null); }}
          className="p-2 rounded-xl bg-primary text-primary-foreground"
        >
          {showCreate ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </motion.button>
      </div>

      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-card rounded-2xl border border-border p-4 space-y-3"
          >
            <label className="block text-xs font-display font-bold text-muted-foreground">Deck Name *</label>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder='e.g. "My Walgreens Prescription Tips"'
              className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary"
            />
            <label className="block text-xs font-display font-bold text-muted-foreground">Description (optional)</label>
            <input
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="What's this deck for?"
              className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary"
            />
            <label className="block text-xs font-display font-bold text-muted-foreground">Color</label>
            <div className="flex gap-2">
              {DECK_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition-all ${selectedColor === c ? "border-foreground scale-110" : "border-transparent"}`}
                  style={{ background: c }}
                />
              ))}
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleCreate}
              disabled={!newName.trim()}
              className="w-full py-2.5 gradient-primary text-primary-foreground rounded-xl font-display font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Create Deck
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {decks.length === 0 && !showCreate && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-card rounded-2xl border-2 border-dashed border-primary/30 p-6 text-center space-y-3"
        >
          <Sparkles className="w-10 h-10 mx-auto text-primary" />
          <h4 className="font-display font-bold text-foreground">Build Your Own Deck!</h4>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-xs mx-auto">
            Create custom flashcard decks for any topic — prescriptions, drug interactions, state laws, or Walgreens-specific tips.
          </p>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreate(true)}
            className="mx-auto px-5 py-2.5 gradient-primary text-primary-foreground rounded-xl font-display font-bold text-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Create Your First Deck
          </motion.button>
        </motion.div>
      )}

      {decks.map((deck, i) => (
        <motion.div
          key={deck.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="flex items-center gap-3 bg-card rounded-2xl p-3 border border-border shadow-card cursor-pointer hover:shadow-elevated transition-shadow"
          onClick={() => onSelectDeck(deck.id, deck.name)}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-display font-bold text-lg shrink-0"
            style={{ background: deck.color }}
          >
            {deck.name[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-sm text-foreground truncate">{deck.name}</p>
            <p className="text-xs text-muted-foreground">
              {deck.cardCount} {deck.cardCount === 1 ? "card" : "cards"}
              {deck.description && ` · ${deck.description}`}
            </p>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); handleDelete(deck.id); }}
            className={`p-1.5 rounded-lg transition-colors shrink-0 ${
              confirmDelete === deck.id
                ? "bg-destructive text-destructive-foreground"
                : "hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
            }`}
            title={confirmDelete === deck.id ? "Tap again to confirm" : "Delete deck"}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
        </motion.div>
      ))}
    </div>
  );
};

export default CustomDeckManager;
