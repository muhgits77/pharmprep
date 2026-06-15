import { useState, useEffect, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Trophy, LogIn, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ptceToQuizQuestion, type PtceQuestion } from "@/hooks/usePtceQuestions";
import type { QuizQuestion } from "@/data/studyData";

const SAMPLE_COUNT = 5;

const SampleQuiz = memo(() => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [sampleQuestions, setSampleQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [started, setStarted] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    if (!started) return;

    let cancelled = false;

    const loadQuestions = async () => {
      setLoading(true);
      try {
        const { data, count, error } = await supabase.from("ptce_questions").select("*", { count: "exact" }).limit(200);

        if (cancelled) return;

        if (error) throw error;

        if (data && data.length >= SAMPLE_COUNT) {
          const shuffled = [...(data as unknown as PtceQuestion[])].sort(() => Math.random() - 0.5);
          setSampleQuestions(shuffled.slice(0, SAMPLE_COUNT).map((q, i) => ptceToQuizQuestion(q, i)));
          setTotalCount(count ?? data.length);
          return;
        }

        // Fallback to static data
        const { quizQuestions } = await import("@/data/studyData");
        const shuffledStatic = [...quizQuestions].sort(() => Math.random() - 0.5);
        setSampleQuestions(shuffledStatic.slice(0, SAMPLE_COUNT));
        setTotalCount(quizQuestions.length);
      } catch (err) {
        console.error("Failed to load sample questions:", err);
        // Last resort fallback
        const { quizQuestions } = await import("@/data/studyData");
        const shuffled = [...quizQuestions].sort(() => Math.random() - 0.5);
        setSampleQuestions(shuffled.slice(0, SAMPLE_COUNT));
        setTotalCount(quizQuestions.length);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadQuestions();

    return () => {
      cancelled = true;
    };
  }, [started]);

  const question = sampleQuestions[currentIndex];

  const handleSelect = useCallback(
    (index: number) => {
      if (selected !== null) return;
      setSelected(index);
      if (index === question?.correctIndex) {
        setScore((prev) => prev + 1);
      }
    },
    [selected, question?.correctIndex],
  );

  const handleNext = useCallback(() => {
    if (currentIndex < sampleQuestions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  }, [currentIndex, sampleQuestions.length]);

  const handleRestart = useCallback(() => {
    setCurrentIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    setStarted(false);
  }, []);

  if (!started) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mx-4 sm:mx-5 mb-6"
      >
        <div className="bg-card/90 backdrop-blur-sm rounded-2xl p-5 sm:p-6 border border-border/60 shadow-xl shadow-black/10 text-center">
          <span className="text-4xl mb-3 block">🧪</span>
          <h3 className="font-bold text-xl text-foreground mb-2">Quick Practice — 5 Questions</h3>
          <p className="text-sm text-muted-foreground mb-5">Test yourself instantly. No signup required!</p>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => setStarted(true)}
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all"
          >
            Start Now
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </motion.div>
    );
  }

  if (loading || sampleQuestions.length === 0) {
    return (
      <div className="mx-5 mb-6 flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Loader2 className="w-7 h-7 animate-spin mb-3 text-primary" />
        <p className="text-sm">Loading sample questions...</p>
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((score / SAMPLE_COUNT) * 100);
    const isGreat = pct >= 80;
    const isGood = pct >= 60 && pct < 80;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-4 sm:mx-5 mb-6"
      >
        <div className="bg-card/90 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-border/60 shadow-xl shadow-black/10 text-center">
          <Trophy
            className={`w-14 h-14 mx-auto mb-4 ${isGreat ? "text-yellow-400" : isGood ? "text-emerald-400" : "text-muted-foreground"}`}
          />
          <h3 className="font-bold text-2xl sm:text-3xl text-foreground mb-2">
            {isGreat ? "Excellent! 🎉" : isGood ? "Solid effort! 💪" : "Good start! 📚"}
          </h3>
          <p className="text-4xl sm:text-5xl font-black text-primary mb-2">{pct}%</p>
          <p className="text-base text-muted-foreground mb-6">
            {score} / {SAMPLE_COUNT} correct
          </p>

          <div className="flex flex-col gap-3 max-w-sm mx-auto">
            {!user && (
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => navigate("/auth")}
                className="flex items-center justify-center gap-2 py-3 px-5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold rounded-xl shadow-lg shadow-amber-500/20"
              >
                <LogIn className="w-4 h-4" />
                Sign Up Free – Save Progress
              </motion.button>
            )}
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate("/quiz")}
              className="flex items-center justify-center gap-2 py-3 px-5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20"
            >
              Full Quiz ({totalCount}+ questions)
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <button
              onClick={handleRestart}
              className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
            >
              <RotateCcw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-4 sm:mx-5 mb-6">
      <div className="bg-card/90 backdrop-blur-sm rounded-2xl p-5 sm:p-6 border border-border/60 shadow-xl shadow-black/10">
        {/* Progress */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1 h-2.5 bg-muted/60 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / SAMPLE_COUNT) * 100}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>
          <span className="text-xs font-bold text-muted-foreground whitespace-nowrap">
            {currentIndex + 1} / {SAMPLE_COUNT}
          </span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={question.id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25 }}
          >
            <span className="inline-block text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full mb-3">
              {question.category}
            </span>

            <h4 className="font-bold text-base sm:text-lg leading-tight mb-4 text-foreground">{question.question}</h4>

            <div className="grid gap-2.5">
              {question.options.map((option, i) => {
                const isSelected = selected === i;
                const isCorrect = i === question.correctIndex;
                let variant = "bg-muted/50 hover:bg-muted border border-border/50";

                if (selected !== null) {
                  if (isCorrect) variant = "bg-emerald-950/40 border-emerald-600/60 text-emerald-100";
                  else if (isSelected) variant = "bg-red-950/40 border-red-600/60 text-red-100";
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleSelect(i)}
                    disabled={selected !== null}
                    aria-pressed={isSelected}
                    className={`group relative w-full text-left p-3.5 sm:p-4 rounded-xl transition-all ${variant} disabled:opacity-80 focus:outline-none focus:ring-2 focus:ring-primary/40`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold border ${
                          isCorrect && selected !== null
                            ? "bg-emerald-600 border-emerald-400 text-white"
                            : isSelected && !isCorrect
                              ? "bg-red-600 border-red-400 text-white"
                              : "bg-background/60 border-border text-muted-foreground"
                        }`}
                      >
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1 pt-0.5">{option}</span>
                      {selected !== null && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      )}
                      {selected !== null && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-4 overflow-hidden"
              >
                <div className="p-4 bg-muted/40 rounded-xl border border-border/40 text-sm">
                  <span className="font-semibold text-foreground block mb-1">Explanation:</span>
                  <p className="text-muted-foreground leading-relaxed">{question.explanation}</p>
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        {selected !== null && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleNext}
            className="mt-5 w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all"
          >
            {currentIndex < SAMPLE_COUNT - 1 ? "Next Question" : "Show Results"}
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        )}
      </div>
    </motion.div>
  );
});

SampleQuiz.displayName = "SampleQuiz";

export default SampleQuiz;
