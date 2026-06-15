import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Flame, Trophy, Target, TrendingUp, Award, Star, BookOpen, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CalendarSection from "@/components/CalendarSection";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useBadgeAwarder, allBadgeDefs } from "@/hooks/useBadgeAwarder";

interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  earned: boolean;
}

const ProgressPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { checkAndAwardStreakBadges } = useBadgeAwarder();
  const [streak, setStreak] = useState({ current: 0, longest: 0, totalDays: 0 });
  const [earnedBadges, setEarnedBadges] = useState<string[]>([]);
  const [stats, setStats] = useState({ quizzes: 0, flashcards: 0, mathDrills: 0 });
  const [activeTab, setActiveTab] = useState<"stats" | "calendar">("stats");

  useEffect(() => {
    if (!user) return;
    const fetchProgress = async () => {
      const { data: streakData } = await supabase
        .from("user_streaks")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (streakData) {
        const currentStreak = streakData.current_streak ?? 0;
        const totalDays = streakData.total_study_days ?? 0;
        setStreak({ current: currentStreak, longest: streakData.longest_streak ?? 0, totalDays });
        checkAndAwardStreakBadges(currentStreak, totalDays);
      }
      const { data: badgeData } = await supabase
        .from("user_badges")
        .select("badge_id")
        .eq("user_id", user.id);
      if (badgeData) {
        setEarnedBadges(badgeData.map((b) => b.badge_id));
      }
      const { count: quizCount } = await supabase
        .from("user_progress")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("module", "quiz");
      const { count: cardCount } = await supabase
        .from("user_progress")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("module", "flashcard");
      const { count: mathCount } = await supabase
        .from("user_progress")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("module", "math");
      setStats({ quizzes: quizCount || 0, flashcards: cardCount || 0, mathDrills: mathCount || 0 });
    };
    fetchProgress();
  }, [user]);

  const badges = allBadgeDefs.map((b) => ({ ...b, earned: earnedBadges.includes(b.id) }));

  return (
    <div className="pb-8">
      <header className="px-5 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => navigate("/")} className="p-2 rounded-xl bg-muted text-muted-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display font-black text-xl text-foreground">Progress</h1>
      </header>

      {!user ? (
        <div className="px-5 py-12 text-center">
          <Award className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="font-display font-bold text-xl text-foreground mb-2">Track Your Progress</h2>
          <p className="text-sm text-muted-foreground mb-6">Sign in to save your streaks, scores, and earn badges!</p>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => navigate("/auth")}
            className="px-6 py-3 gradient-primary text-primary-foreground rounded-2xl font-display font-bold shadow-card">
            Sign In / Sign Up
          </motion.button>
        </div>
      ) : (
        <div className="px-5 space-y-5">
          {/* Tab Switcher */}
          <div className="flex gap-2 bg-muted rounded-2xl p-1">
            <button
              onClick={() => setActiveTab("stats")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-display font-bold transition-colors ${
                activeTab === "stats" ? "gradient-primary text-primary-foreground shadow-card" : "text-muted-foreground"
              }`}
            >
              <Trophy className="w-4 h-4" /> Stats
            </button>
            <button
              onClick={() => setActiveTab("calendar")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-display font-bold transition-colors ${
                activeTab === "calendar" ? "gradient-primary text-primary-foreground shadow-card" : "text-muted-foreground"
              }`}
            >
              <CalendarDays className="w-4 h-4" /> Calendar
            </button>
          </div>

          {activeTab === "stats" ? (
            <>
              {/* Streak Banner */}
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="gradient-warm rounded-2xl p-5 shadow-elevated">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-background/20 rounded-xl flex items-center justify-center">
                    <Flame className="w-8 h-8 text-secondary-foreground" />
                  </div>
                  <div>
                    <p className="font-display font-black text-3xl text-secondary-foreground">{streak.current}</p>
                    <p className="text-sm text-secondary-foreground/80 font-body">Day Streak</p>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-xs text-secondary-foreground/70">Best: {streak.longest} days</p>
                    <p className="text-xs text-secondary-foreground/70">Total: {streak.totalDays} days</p>
                  </div>
                </div>
              </motion.div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Quizzes", value: stats.quizzes, icon: Target, color: "text-coral" },
                  { label: "Cards", value: stats.flashcards, icon: BookOpen, color: "text-primary" },
                  { label: "Math", value: stats.mathDrills, icon: TrendingUp, color: "text-sky" },
                ].map((stat, i) => (
                  <motion.div key={stat.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }}
                    className="bg-card rounded-2xl p-4 text-center shadow-card border border-border">
                    <stat.icon className={`w-6 h-6 mx-auto mb-1 ${stat.color}`} />
                    <p className="font-display font-black text-2xl text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Badges */}
              <div>
                <h2 className="font-display font-bold text-lg text-foreground mb-3 flex items-center gap-2">
                  <Star className="w-5 h-5 text-sunshine" /> Badges
                </h2>
                <div className="grid grid-cols-4 gap-3">
                  {badges.map((badge, i) => (
                    <motion.div key={badge.id} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.05 }}
                      className={`flex flex-col items-center gap-1 p-3 rounded-2xl border ${
                        badge.earned ? "bg-card border-primary/30 shadow-card" : "bg-muted/50 border-border opacity-50"
                      }`}>
                      <span className="text-2xl">{badge.icon}</span>
                      <span className="text-[10px] font-display font-bold text-center text-foreground leading-tight">{badge.name}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <CalendarSection />
          )}
        </div>
      )}
    </div>
  );
};

export default ProgressPage;
