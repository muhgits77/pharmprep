import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import confetti from "canvas-confetti";
import { toast } from "sonner";

export interface BadgeDef {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export const allBadgeDefs: BadgeDef[] = [
  { id: "first_quiz", name: "Quiz Starter", icon: "🧪", description: "Complete your first quiz" },
  { id: "perfect_score", name: "Perfect Score", icon: "💯", description: "Score 100% on any quiz" },
  { id: "streak_3", name: "3-Day Streak", icon: "🔥", description: "Study 3 days in a row" },
  { id: "streak_7", name: "Week Warrior", icon: "⚡", description: "7-day study streak" },
  { id: "streak_14", name: "Unstoppable", icon: "🌟", description: "14-day study streak" },
  { id: "math_master", name: "Math Master", icon: "🧮", description: "Score 70%+ on math drills" },
  { id: "math_whiz", name: "Math Whiz", icon: "🎯", description: "Score 90%+ on math drills" },
  { id: "drug_guru", name: "Drug Guru", icon: "💊", description: "Review 25+ drug cards" },
  { id: "drug_master", name: "Drug Master", icon: "🏅", description: "Review 50+ drug cards" },
  { id: "law_scholar", name: "Law Scholar", icon: "⚖️", description: "Complete a state law quiz" },
  { id: "state_law_pro", name: "State Law Pro", icon: "🗺️", description: "Complete 3+ state law quizzes" },
  { id: "ai_explorer", name: "AI Explorer", icon: "🤖", description: "Ask 10+ AI questions" },
  { id: "mock_exam_done", name: "Exam Warrior", icon: "📝", description: "Complete a mock PTCE exam" },
  { id: "full_prep_pro", name: "Full Prep Pro", icon: "🏆", description: "Score 80%+ on mock PTCE" },
  { id: "daily_learner", name: "Daily Learner", icon: "📚", description: "Study 5+ days total" },
  { id: "ky_law_pro", name: "KY Law Pro", icon: "🐴", description: "Ace the Kentucky law quiz" },
  { id: "deck_master", name: "Deck Master", icon: "🃏", description: "Build 50+ cards in a deck or 5+ decks" },
  { id: "memory_master", name: "Memory Master", icon: "🧠", description: "Win Memory Match in ≤20 moves" },
];

const badgeMeta: Record<string, { name: string; icon: string }> = {};
allBadgeDefs.forEach((b) => { badgeMeta[b.id] = { name: b.name, icon: b.icon }; });

export function useBadgeAwarder() {
  const { user, session } = useAuth();

  const awardBadge = useCallback(
    async (badgeId: string, proof?: Record<string, any>) => {
      if (!user || !session?.access_token) return false;

      // Check if already earned (client-side quick check)
      const { data: existing } = await supabase
        .from("user_badges")
        .select("id")
        .eq("user_id", user.id)
        .eq("badge_id", badgeId)
        .maybeSingle();

      if (existing) return false;

      // Call server-side edge function for validated awarding
      const { data, error } = await supabase.functions.invoke("award-badge", {
        body: { badge_id: badgeId, proof: proof || {} },
      });

      if (error) {
        console.error("Badge award error:", error);
        return false;
      }

      if (!data?.awarded) return false;

      const meta = badgeMeta[badgeId];
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      toast.success(`${meta?.icon || "🏅"} Badge Unlocked: ${meta?.name || badgeId}!`, {
        description: "Check your Progress page to see all badges.",
        duration: 4000,
      });

      return true;
    },
    [user, session]
  );

  const checkAndAwardQuizBadges = useCallback(
    async (score: number, total: number) => {
      if (!user) return;
      await awardBadge("first_quiz", { score, total });
      if (score === total && total > 0) {
        await awardBadge("perfect_score", { score, total });
      }
    },
    [user, awardBadge]
  );

  const checkAndAwardMockExamBadges = useCallback(
    async (score: number, total: number) => {
      if (!user) return;
      await awardBadge("mock_exam_done", { score, total });
      const pct = total > 0 ? (score / total) * 100 : 0;
      if (pct >= 80) await awardBadge("full_prep_pro", { score, total });
      if (pct === 100) await awardBadge("perfect_score", { score, total });
    },
    [user, awardBadge]
  );

  const checkAndAwardStreakBadges = useCallback(
    async (currentStreak: number, totalDays?: number) => {
      if (!user) return;
      if (currentStreak >= 3) await awardBadge("streak_3");
      if (currentStreak >= 7) await awardBadge("streak_7");
      if (currentStreak >= 14) await awardBadge("streak_14");
      if (totalDays && totalDays >= 5) await awardBadge("daily_learner");
    },
    [user, awardBadge]
  );

  const checkAndAwardCardBadges = useCallback(
    async (totalReviewed: number) => {
      if (!user) return;
      if (totalReviewed >= 25) await awardBadge("drug_guru");
      if (totalReviewed >= 50) await awardBadge("drug_master");
    },
    [user, awardBadge]
  );

  const checkAndAwardMathBadge = useCallback(
    async (score: number, total: number) => {
      if (!user) return;
      if (total >= 5 && score / total >= 0.7) await awardBadge("math_master", { score, total });
      if (total >= 5 && score / total >= 0.9) await awardBadge("math_whiz", { score, total });
    },
    [user, awardBadge]
  );

  const checkAndAwardStateLawBadges = useCallback(
    async (state: string, score: number, total: number, completedStates: number) => {
      if (!user) return;
      await awardBadge("law_scholar");
      if (completedStates >= 3) await awardBadge("state_law_pro");
      if (state === "Kentucky" && total > 0 && score / total >= 0.8)
        await awardBadge("ky_law_pro", { state, score, total });
    },
    [user, awardBadge]
  );

  const checkAndAwardDeckMasterBadge = useCallback(
    async () => {
      if (!user) return;
      await awardBadge("deck_master");
    },
    [user, awardBadge]
  );

  return {
    awardBadge,
    checkAndAwardQuizBadges,
    checkAndAwardMockExamBadges,
    checkAndAwardStreakBadges,
    checkAndAwardCardBadges,
    checkAndAwardMathBadge,
    checkAndAwardStateLawBadges,
    checkAndAwardDeckMasterBadge,
  };
}
