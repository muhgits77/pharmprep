import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import type { Flashcard as FlashcardType } from "@/data/studyData";

interface FlashcardProps {
  card: FlashcardType;
  current: number;
  total: number;
  onNext: () => void;
  onPrev: () => void;
}

const FlashcardComponent = ({ card, current, total, onNext, onPrev }: FlashcardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleFlip = () => setIsFlipped(!isFlipped);

  const categoryColors: Record<string, string> = {
    "Pharmacy Law": "bg-coral text-coral-foreground",
    "Pharmacy Math": "bg-sky text-sky-foreground",
    "Top Drugs": "bg-primary text-primary-foreground",
    "Pharmacology": "bg-lavender text-lavender-foreground",
    "Medication Safety": "bg-sunshine text-sunshine-foreground",
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Progress */}
      <div className="flex items-center gap-2 w-full max-w-sm">
        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full gradient-primary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${((current + 1) / total) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <span className="text-sm font-display font-bold text-muted-foreground">
          {current + 1}/{total}
        </span>
      </div>

      {/* Category badge */}
      <span className={`px-3 py-1 rounded-full text-xs font-bold ${categoryColors[card.category] || "bg-muted text-muted-foreground"}`}>
        {card.category}
      </span>

      {/* Card */}
      <div className="w-full max-w-sm perspective-1000" style={{ perspective: "1000px" }}>
        <motion.div
          className="relative w-full cursor-pointer"
          style={{ minHeight: "280px", transformStyle: "preserve-3d" }}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          onClick={handleFlip}
        >
          {/* Front */}
          <div
            className="absolute inset-0 bg-card rounded-3xl shadow-elevated p-6 flex flex-col items-center justify-center border-2 border-primary/20"
            style={{ backfaceVisibility: "hidden" }}
          >
            <p className="text-sm text-muted-foreground font-body mb-3">Tap to reveal answer</p>
            <h3 className="font-display font-bold text-xl text-center text-card-foreground leading-relaxed">
              {card.question}
            </h3>
            <RotateCcw className="w-5 h-5 text-muted-foreground mt-4 animate-pulse-soft" />
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 gradient-primary rounded-3xl shadow-elevated p-6 flex flex-col items-center justify-center"
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          >
            <p className="text-sm text-primary-foreground/70 font-body mb-3">Answer</p>
            <h3 className="font-display font-bold text-xl text-center text-primary-foreground leading-relaxed">
              {card.answer}
            </h3>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-4">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => { setIsFlipped(false); onPrev(); }}
          className="p-3 rounded-full bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
          disabled={current === 0}
        >
          <ChevronLeft className="w-5 h-5" />
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => { setIsFlipped(false); onNext(); }}
          className="p-3 rounded-full bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
          disabled={current === total - 1}
        >
          <ChevronRight className="w-5 h-5" />
        </motion.button>
      </div>
    </div>
  );
};

export default FlashcardComponent;
