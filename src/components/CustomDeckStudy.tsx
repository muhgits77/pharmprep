import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, RotateCcw, ThumbsUp, ThumbsDown, Meh, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";
import DeckEditorView from "./DeckEditorView";

interface CustomCard {
  id: string;
  front: string;
  back: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review: string;
}

interface CustomDeckStudyProps {
  deckId: string;
  deckName: string;
  onBack: () => void;
}

type ViewMode = "study" | "editor";

const CustomDeckStudy = ({ deckId, deckName, onBack }: CustomDeckStudyProps) => {
  const { user } = useAuth();
  const [cards, setCards] = useState<CustomCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("study");

  useEffect(() => { fetchCards(); }, [deckId]);

  const fetchCards = async () => {
    const { data } = await supabase
      .from("custom_cards").select("*").eq("deck_id", deckId)
      .order("next_review", { ascending: true });
    if (data) setCards(data);
  };

  const handleRate = async (quality: number) => {
    const card = cards[currentIndex];
    if (!card) return;
    let { ease_factor, interval_days, repetitions } = card;
    if (quality >= 3) {
      if (repetitions === 0) interval_days = 1;
      else if (repetitions === 1) interval_days = 6;
      else interval_days = Math.round(interval_days * ease_factor);
      repetitions += 1;
      confetti({ particleCount: 40, spread: 40, origin: { y: 0.7 } });
    } else { repetitions = 0; interval_days = 1; }
    ease_factor = Math.max(1.3, ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + interval_days);
    await supabase.from("custom_cards").update({
      ease_factor, interval_days, repetitions, next_review: nextReview.toISOString().split("T")[0],
    }).eq("id", card.id);
    setIsFlipped(false);
    if (currentIndex < cards.length - 1) setCurrentIndex(i => i + 1);
    else { toast({ title: "Deck complete! 🎉" }); setCurrentIndex(0); }
  };

  const card = cards[currentIndex];

  // Editor mode → full deck editor
  if (viewMode === "editor") {
    return (
      <DeckEditorView
        deckId={deckId}
        deckName={deckName}
        cards={cards}
        onCardsChange={fetchCards}
        onBack={() => setViewMode("study")}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="p-2 rounded-xl bg-muted text-muted-foreground">
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
        <h2 className="font-display font-bold text-lg text-foreground flex-1 truncate">{deckName}</h2>
        <span className="text-xs font-display text-muted-foreground bg-muted px-2 py-1 rounded-lg">
          {cards.length} {cards.length === 1 ? "card" : "cards"}
        </span>
      </div>

      {/* Mode tabs */}
      <div className="flex gap-1 bg-muted rounded-xl p-1">
        <button onClick={() => setViewMode("study")}
          className="flex-1 py-1.5 rounded-lg text-xs font-display font-bold transition-colors gradient-primary text-primary-foreground shadow-card">
          📖 Study
        </button>
        <button onClick={() => setViewMode("editor")}
          className="flex-1 py-1.5 rounded-lg text-xs font-display font-bold transition-colors text-muted-foreground">
          🃏 Deck Editor
        </button>
      </div>

      {/* Study mode */}
      {cards.length === 0 ? (
        <div className="text-center py-10 space-y-3">
          <p className="text-4xl">🎴</p>
          <h4 className="font-display font-bold text-foreground">No cards yet!</h4>
          <p className="text-xs text-muted-foreground max-w-xs mx-auto">
            Open the Deck Editor to add cards from the pool or create your own.
          </p>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setViewMode("editor")}
            className="mx-auto px-5 py-2.5 gradient-cool text-accent-foreground rounded-xl font-display font-bold text-sm flex items-center gap-2">
            <Plus className="w-4 h-4" /> Open Deck Editor
          </motion.button>
        </div>
      ) : card ? (
        <>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
              <motion.div className="h-full gradient-primary rounded-full" animate={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }} />
            </div>
            <span className="text-sm font-display font-bold text-muted-foreground">{currentIndex + 1}/{cards.length}</span>
          </div>

          <div className="w-full max-w-sm mx-auto" style={{ perspective: "1000px" }}>
            <motion.div className="relative w-full cursor-pointer" style={{ minHeight: "260px", transformStyle: "preserve-3d" }}
              animate={{ rotateY: isFlipped ? 180 : 0 }} transition={{ duration: 0.5, ease: "easeInOut" }}
              onClick={() => setIsFlipped(!isFlipped)}>
              <div className="absolute inset-0 bg-card rounded-3xl shadow-elevated p-6 flex flex-col items-center justify-center border-2 border-primary/20"
                style={{ backfaceVisibility: "hidden" }}>
                <p className="text-sm text-muted-foreground font-body mb-3">Tap to flip</p>
                <h3 className="font-display font-bold text-xl text-center text-card-foreground leading-relaxed">{card.front}</h3>
                <RotateCcw className="w-5 h-5 text-muted-foreground mt-4 animate-pulse" />
              </div>
              <div className="absolute inset-0 gradient-primary rounded-3xl shadow-elevated p-6 flex flex-col items-center justify-center"
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                <p className="text-sm text-primary-foreground/70 font-body mb-3">Answer</p>
                <h3 className="font-display font-bold text-xl text-center text-primary-foreground leading-relaxed">{card.back}</h3>
              </div>
            </motion.div>
          </div>

          {isFlipped && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center gap-3">
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleRate(1)}
                className="flex flex-col items-center gap-1 px-4 py-2 bg-destructive/10 text-destructive rounded-xl">
                <ThumbsDown className="w-5 h-5" /><span className="text-[10px] font-display font-bold">Hard</span>
              </motion.button>
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleRate(3)}
                className="flex flex-col items-center gap-1 px-4 py-2 bg-sunshine/10 text-sunshine rounded-xl">
                <Meh className="w-5 h-5" /><span className="text-[10px] font-display font-bold">OK</span>
              </motion.button>
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleRate(5)}
                className="flex flex-col items-center gap-1 px-4 py-2 bg-primary/10 text-primary rounded-xl">
                <ThumbsUp className="w-5 h-5" /><span className="text-[10px] font-display font-bold">Easy</span>
              </motion.button>
            </motion.div>
          )}
        </>
      ) : null}
    </div>
  );
};

export default CustomDeckStudy;
