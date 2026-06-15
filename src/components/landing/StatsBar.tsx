import { memo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { expandedFlashcards } from "@/data/flashcardsExpanded";
import { pillDatabase } from "@/data/pillDatabase";

const StatsBar = memo(() => {
  const { user } = useAuth();

  const [questionCount, setQuestionCount] = useState<number | null>(null);
  const [flashcardCount, setFlashcardCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(!!user);

  useEffect(() => {
    if (!user) {
      setFlashcardCount(expandedFlashcards.length);
      setQuestionCount(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    const fetchStats = async () => {
      setIsLoading(true);
      try {
        const [qRes, fRes] = await Promise.all([
          supabase.from("ptce_questions").select("*", { count: "exact", head: true }),
          supabase.from("flashcards").select("*", { count: "exact", head: true }),
        ]);

        if (cancelled) return;

        setQuestionCount(qRes.count ?? 0);
        setFlashcardCount(fRes.count != null && fRes.count > 0 ? fRes.count : expandedFlashcards.length);
      } catch (err) {
        console.error("Stats fetch error:", err);
        setFlashcardCount(expandedFlashcards.length);
        setQuestionCount(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchStats();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Helper to get display value safely
  const getStatValue = (label: string) => {
    if (label === "Flashcards") {
      return flashcardCount != null ? flashcardCount.toLocaleString() : expandedFlashcards.length.toLocaleString();
    }
    if (label === "Questions") {
      return questionCount != null ? questionCount.toLocaleString() : "1,200+";
    }
    if (label === "Pill IDs") {
      return pillDatabase.length.toLocaleString();
    }
    return "—";
  };

  const stats = [
    { label: "Flashcards", icon: "🃏", isLoading: false },
    { label: "Questions", icon: "✅", isLoading: isLoading || questionCount === null },
    { label: "Pill IDs", icon: "💊🔍", isLoading: false },
  ];

  return (
    <div className="px-4 sm:px-5 mb-6 grid grid-cols-3 gap-3 sm:gap-4">
      {stats.map((stat, i) => {
        const value = getStatValue(stat.label);
        const showSkeleton = stat.isLoading;

        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 + i * 0.12 }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="bg-card/90 backdrop-blur-sm rounded-2xl p-4 sm:p-5 text-center border border-border/50 shadow-lg shadow-black/10 flex flex-col items-center justify-center min-h-[120px] sm:min-h-[130px]"
          >
            <span className="text-3xl sm:text-4xl mb-2.5 block">{stat.icon}</span>

            {showSkeleton ? (
              <div className="h-8 w-20 sm:w-24 mx-auto bg-muted/50 rounded-md animate-pulse mb-2" />
            ) : (
              <p className="font-display font-black text-2xl sm:text-3xl text-foreground tracking-tight">{value}</p>
            )}

            <p className="text-xs sm:text-sm font-medium text-muted-foreground mt-1.5">{stat.label}</p>
          </motion.div>
        );
      })}
    </div>
  );
});

StatsBar.displayName = "StatsBar";

export default StatsBar;
