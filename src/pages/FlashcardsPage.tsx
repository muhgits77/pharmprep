import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Shuffle, Calendar, Zap, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FlashcardComponent from "@/components/FlashcardComponent";
import CustomDeckManager from "@/components/CustomDeckManager";
import CustomDeckStudy from "@/components/CustomDeckStudy";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useBadgeAwarder } from "@/hooks/useBadgeAwarder";
import type { Flashcard } from "@/data/studyData";

const categories = ["All", "Top Drugs", "Pharmacology", "Pharmacy Law", "Pharmacy Math", "Medication Safety"];

interface CardReview {
  card_id: number;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review: string | null;
}

function sm2(review: CardReview, quality: number): Partial<CardReview> {
  let { ease_factor, interval_days, repetitions } = review;

  if (quality < 3) {
    repetitions = 0;
    interval_days = 0;
  } else {
    if (repetitions === 0) interval_days = 1;
    else if (repetitions === 1) interval_days = 3;
    else interval_days = Math.round(interval_days * ease_factor);
    repetitions++;
  }

  ease_factor = Math.max(1.3, ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + interval_days);

  return {
    ease_factor,
    interval_days,
    repetitions,
    next_review: nextDate.toISOString().split("T")[0],
  };
}

const FlashcardsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { checkAndAwardCardBadges } = useBadgeAwarder();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeTab, setActiveTab] = useState<"builtin" | "due" | "custom">("builtin");
  const [selectedDeck, setSelectedDeck] = useState<{ id: string; name: string } | null>(null);
  const [reviews, setReviews] = useState<Record<number, CardReview>>({});
  const [dueCards, setDueCards] = useState<number[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch flashcards from database
  useEffect(() => {
    const fetchFlashcards = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("flashcards")
        .select("id, category, question, answer")
        .order("created_at", { ascending: true });

      if (!error && data) {
        const mapped: Flashcard[] = data.map((row, index) => ({
          id: index + 1,
          category: row.category,
          question: row.question,
          answer: row.answer,
        }));
        setFlashcards(mapped);
      }
      setLoading(false);
    };
    fetchFlashcards();
  }, []);

  // Fetch SRS reviews
  useEffect(() => {
    if (!user || flashcards.length === 0) return;
    const fetchReviews = async () => {
      const { data } = await supabase
        .from("card_reviews")
        .select("card_id, ease_factor, interval_days, repetitions, next_review")
        .eq("user_id", user.id);
      if (data) {
        const map: Record<number, CardReview> = {};
        const today = new Date().toISOString().split("T")[0];
        const due: number[] = [];
        data.forEach((r: any) => {
          map[r.card_id] = r;
          if (!r.next_review || r.next_review <= today) due.push(r.card_id);
        });
        setReviews(map);
        // Also add cards never reviewed
        const reviewedIds = new Set(data.map((r: any) => r.card_id));
        flashcards.forEach((c) => {
          if (!reviewedIds.has(c.id)) due.push(c.id);
        });
        setDueCards(due);
      }
    };
    fetchReviews();
  }, [user, flashcards]);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return flashcards;
    return flashcards.filter((c) => c.category === activeCategory);
  }, [activeCategory, flashcards]);

  const [shuffled, setShuffled] = useState(false);
  const cards = useMemo(() => {
    if (activeTab === "due") {
      const dueSet = new Set(dueCards);
      return flashcards.filter((c) => dueSet.has(c.id));
    }
    if (!shuffled) return filtered;
    return [...filtered].sort(() => Math.random() - 0.5);
  }, [filtered, shuffled, activeTab, dueCards, flashcards]);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setCurrentIndex(0);
  };

  const handleSrsRating = async (quality: number) => {
    if (!user || activeTab !== "due" || cards.length === 0) return;
    const card = cards[currentIndex];
    const existing = reviews[card.id] || {
      card_id: card.id,
      ease_factor: 2.5,
      interval_days: 0,
      repetitions: 0,
      next_review: null,
    };

    const updates = sm2(existing, quality);

    const { error } = await supabase
      .from("card_reviews")
      .upsert({
        user_id: user.id,
        card_id: card.id,
        ease_factor: updates.ease_factor!,
        interval_days: updates.interval_days!,
        repetitions: updates.repetitions!,
        next_review: updates.next_review!,
        last_reviewed_at: new Date().toISOString(),
      }, { onConflict: "user_id,card_id" });

    if (!error) {
      setReviews((prev) => ({ ...prev, [card.id]: { ...existing, ...updates } as CardReview }));
      setDueCards((prev) => prev.filter((id) => id !== card.id));
      const totalReviewed = Object.keys(reviews).length + 1;
      checkAndAwardCardBadges(totalReviewed);
      if (currentIndex < cards.length - 1) setCurrentIndex((i) => i + 1);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="pb-8">
      <header className="px-5 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => navigate("/")} className="p-2 rounded-xl bg-muted text-muted-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display font-black text-xl text-foreground flex-1">Flashcards</h1>
        {activeTab === "builtin" && (
          <button
            onClick={() => setShuffled(!shuffled)}
            className={`p-2 rounded-xl transition-colors ${shuffled ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
          >
            <Shuffle className="w-5 h-5" />
          </button>
        )}
      </header>

      {/* Tab Switcher */}
      <div className="px-5 mb-4">
        <div className="flex gap-1 bg-muted rounded-2xl p-1">
          <button
            onClick={() => { setActiveTab("builtin"); setSelectedDeck(null); setCurrentIndex(0); }}
            className={`flex-1 py-2 rounded-xl text-xs font-display font-bold transition-colors ${
              activeTab === "builtin" ? "gradient-primary text-primary-foreground shadow-card" : "text-muted-foreground"
            }`}
          >
            📚 Decks
          </button>
          {user && (
            <button
              onClick={() => { setActiveTab("due"); setCurrentIndex(0); }}
              className={`flex-1 py-2 rounded-xl text-xs font-display font-bold transition-colors relative ${
                activeTab === "due" ? "gradient-warm text-secondary-foreground shadow-card" : "text-muted-foreground"
              }`}
            >
              <Calendar className="w-3 h-3 inline mr-1" />
              Due ({dueCards.length})
            </button>
          )}
          <button
            onClick={() => { setActiveTab("custom"); setCurrentIndex(0); }}
            className={`flex-1 py-2 rounded-xl text-xs font-display font-bold transition-colors ${
              activeTab === "custom" ? "gradient-primary text-primary-foreground shadow-card" : "text-muted-foreground"
            }`}
          >
            ✨ My Decks
          </button>
        </div>
      </div>

      {activeTab === "builtin" ? (
        <>
          <div className="px-5 mb-5 flex gap-2 overflow-x-auto no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-2 rounded-full text-sm font-display font-bold whitespace-nowrap transition-colors ${
                  activeCategory === cat
                    ? "gradient-primary text-primary-foreground shadow-card"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {cards.length > 0 ? (
            <div className="px-5">
              <FlashcardComponent
                card={cards[currentIndex]}
                current={currentIndex}
                total={cards.length}
                onNext={() => setCurrentIndex((i) => Math.min(i + 1, cards.length - 1))}
                onPrev={() => setCurrentIndex((i) => Math.max(i - 1, 0))}
              />
            </div>
          ) : (
            <p className="text-center text-muted-foreground mt-10">No cards in this category yet!</p>
          )}
        </>
      ) : activeTab === "due" ? (
        <div className="px-5">
          {cards.length > 0 ? (
            <>
              <FlashcardComponent
                card={cards[currentIndex]}
                current={currentIndex}
                total={cards.length}
                onNext={() => setCurrentIndex((i) => Math.min(i + 1, cards.length - 1))}
                onPrev={() => setCurrentIndex((i) => Math.max(i - 1, 0))}
              />
              {/* SRS rating buttons */}
              <div className="mt-4 flex gap-2">
                <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleSrsRating(0)}
                  className="flex-1 py-3 bg-destructive/15 text-destructive rounded-2xl font-display font-bold text-sm border border-destructive/30">
                  😣 Again
                </motion.button>
                <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleSrsRating(3)}
                  className="flex-1 py-3 bg-sunshine/15 text-foreground rounded-2xl font-display font-bold text-sm border border-sunshine/30">
                  🤔 Hard
                </motion.button>
                <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleSrsRating(4)}
                  className="flex-1 py-3 bg-primary/15 text-primary rounded-2xl font-display font-bold text-sm border border-primary/30">
                  😊 Good
                </motion.button>
                <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleSrsRating(5)}
                  className="flex-1 py-3 bg-mint/15 text-foreground rounded-2xl font-display font-bold text-sm border border-mint/30">
                  🚀 Easy
                </motion.button>
              </div>
              <p className="text-center text-xs text-muted-foreground mt-2">
                Rate after flipping — this adjusts your review schedule
              </p>
            </>
          ) : (
            <div className="text-center py-12">
              <Zap className="w-12 h-12 mx-auto text-sunshine mb-3" />
              <h3 className="font-display font-bold text-lg text-foreground mb-1">All caught up! 🎉</h3>
              <p className="text-sm text-muted-foreground">No cards due for review today. Great work!</p>
            </div>
          )}
        </div>
      ) : (
        <div className="px-5">
          {selectedDeck ? (
            <CustomDeckStudy
              deckId={selectedDeck.id}
              deckName={selectedDeck.name}
              onBack={() => setSelectedDeck(null)}
            />
          ) : (
            <CustomDeckManager onSelectDeck={(id, name) => setSelectedDeck({ id, name })} />
          )}
        </div>
      )}
    </div>
  );
};

export default FlashcardsPage;
