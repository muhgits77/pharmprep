import { useState, useEffect, useMemo, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Clock, Flag, CheckCircle2, XCircle, ArrowRight, Trophy, RotateCcw, Pause, Play, AlertTriangle, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { QuizQuestion } from "@/data/studyData";
import { buildDynamicExam } from "@/hooks/usePtceQuestions";
import confetti from "canvas-confetti";
import { useBadgeAwarder } from "@/hooks/useBadgeAwarder";

const EXAM_TIME = 110 * 60;

const MockExamPage = () => {
  const navigate = useNavigate();
  const { checkAndAwardMockExamBadges } = useBadgeAwarder();
  const [examStarted, setExamStarted] = useState(false);
  const [loadingExam, setLoadingExam] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(EXAM_TIME);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    if (!examStarted || paused || finished) return;
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(interval); setFinished(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [examStarted, paused, finished]);

  const startExam = async () => {
    setLoadingExam(true);
    try {
      const examQuestions = await buildDynamicExam(90);
      setQuestions(examQuestions);
      setExamStarted(true);
      setTimeLeft(EXAM_TIME);
      setAnswers({});
      setFlagged(new Set());
      setCurrentIndex(0);
      setFinished(false);
      setShowReview(false);
    } catch (e) {
      console.error("Failed to load exam:", e);
    } finally {
      setLoadingExam(false);
    }
  };

  const handleAnswer = useCallback((optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [currentIndex]: optionIndex }));
  }, [currentIndex]);

  const toggleFlag = useCallback(() => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(currentIndex)) next.delete(currentIndex);
      else next.add(currentIndex);
      return next;
    });
  }, [currentIndex]);

  const submitExam = useCallback(() => {
    setFinished(true);
    const examScore = questions.reduce((acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0), 0);
    const pct = Math.round((examScore / questions.length) * 100);
    if (pct >= 80) confetti({ particleCount: 200, spread: 100, origin: { y: 0.5 } });
    checkAndAwardMockExamBadges(examScore, questions.length);
  }, [questions, answers, checkAndAwardMockExamBadges]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const answeredCount = Object.keys(answers).length;
  const question = questions[currentIndex];

  const score = useMemo(() => {
    if (!finished) return { total: 0, byCategory: {} as Record<string, { correct: number; total: number }> };
    let total = 0;
    const byCategory: Record<string, { correct: number; total: number }> = {};
    questions.forEach((q, i) => {
      const cat = q.category;
      if (!byCategory[cat]) byCategory[cat] = { correct: 0, total: 0 };
      byCategory[cat].total++;
      if (answers[i] === q.correctIndex) { total++; byCategory[cat].correct++; }
    });
    return { total, byCategory };
  }, [finished, questions, answers]);

  // Intro screen
  if (!examStarted) {
    return (
      <div className="pb-8">
        <header className="px-5 pt-6 pb-4 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="p-2 rounded-xl bg-muted text-muted-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-black text-xl text-foreground">Mock PTCE Exam</h1>
        </header>
        <div className="px-5 space-y-5">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="gradient-cool rounded-2xl p-6 shadow-elevated text-center">
            <div className="w-16 h-16 mx-auto bg-background/20 rounded-2xl flex items-center justify-center mb-4">
              <Trophy className="w-9 h-9 text-sky-foreground" />
            </div>
            <h2 className="font-display font-black text-2xl text-sky-foreground mb-2">Ready for the Real Deal?</h2>
            <p className="text-sky-foreground/80 text-sm mb-1">Simulates the actual PTCE exam format</p>
          </motion.div>
          <div className="space-y-3">
            {[
              { icon: "📝", label: "90 Questions", desc: "Pulled dynamically from 2000+ question bank" },
              { icon: "⏱️", label: "110 Minutes", desc: "Timed with auto-submit" },
              { icon: "📊", label: "Domain Breakdown", desc: "Weighted by 2026 PTCB blueprint" },
              { icon: "🏳️", label: "Flag & Review", desc: "Mark questions to revisit" },
              { icon: "🎉", label: "Score Report", desc: "Detailed analysis by domain" },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.08 }}
                className="flex items-center gap-3 p-4 bg-card border border-border rounded-2xl shadow-card">
                <span className="text-2xl">{item.icon}</span>
                <div>
                  <p className="font-display font-bold text-foreground text-sm">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
          <motion.button whileTap={{ scale: 0.95 }} onClick={startExam} disabled={loadingExam}
            className="w-full py-4 gradient-primary text-primary-foreground rounded-2xl font-display font-black text-lg shadow-elevated disabled:opacity-60">
            {loadingExam ? <><Loader2 className="w-5 h-5 inline mr-2 animate-spin" /> Loading Questions...</> : "🚀 Start Exam"}
          </motion.button>
        </div>
      </div>
    );
  }

  // Results screen
  if (finished) {
    const pct = Math.round((score.total / questions.length) * 100);
    const passed = pct >= 70;
    return (
      <div className="pb-8">
        <header className="px-5 pt-6 pb-4 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="p-2 rounded-xl bg-muted text-muted-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-black text-xl text-foreground">Exam Results</h1>
        </header>
        <div className="px-5 space-y-5">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className={`${passed ? "gradient-primary" : "gradient-warm"} rounded-2xl p-6 text-center shadow-elevated`}>
            <Trophy className={`w-16 h-16 mx-auto mb-3 ${passed ? "text-primary-foreground" : "text-secondary-foreground"}`} />
            <p className={`text-5xl font-display font-black ${passed ? "text-primary-foreground" : "text-secondary-foreground"}`}>{pct}%</p>
            <p className={`text-sm font-display font-bold mt-1 ${passed ? "text-primary-foreground/80" : "text-secondary-foreground/80"}`}>
              {score.total} / {questions.length} correct
            </p>
            <p className={`text-lg font-display font-black mt-2 ${passed ? "text-primary-foreground" : "text-secondary-foreground"}`}>
              {pct >= 90 ? "Outstanding! 🎉🏆" : pct >= 80 ? "Great Job! 🎉" : passed ? "You Passed! 💪" : "Keep Studying! 📚"}
            </p>
          </motion.div>
          <div>
            <h3 className="font-display font-bold text-foreground mb-3">Domain Breakdown</h3>
            <div className="space-y-2">
              {Object.entries(score.byCategory).map(([cat, data]) => {
                const catPct = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;
                return (
                  <div key={cat} className="bg-card border border-border rounded-2xl p-3 shadow-card">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-display font-bold text-foreground">{cat}</span>
                      <span className={`text-sm font-display font-bold ${catPct >= 70 ? "text-primary" : "text-destructive"}`}>
                        {catPct}% ({data.correct}/{data.total})
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${catPct >= 70 ? "gradient-primary" : "gradient-warm"}`} style={{ width: `${catPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <button onClick={() => setShowReview(!showReview)}
            className="w-full py-3 bg-card border border-border rounded-2xl font-display font-bold text-foreground text-sm shadow-card">
            {showReview ? "Hide" : "Review"} All Answers
          </button>
          {showReview && (
            <div className="space-y-3">
              {questions.map((q, i) => {
                const userAnswer = answers[i];
                const correct = userAnswer === q.correctIndex;
                return (
                  <div key={i} className="bg-card border border-border rounded-2xl p-4 shadow-card">
                    <div className="flex items-start gap-2 mb-2">
                      {correct ? <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" /> : <XCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />}
                      <p className="text-sm font-display font-bold text-foreground">Q{i + 1}: {q.question}</p>
                    </div>
                    {!correct && (
                      <p className="text-xs text-muted-foreground ml-7">
                        Your answer: {q.options[userAnswer] || "Unanswered"} → Correct: {q.options[q.correctIndex]}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground ml-7 mt-1">{q.explanation}</p>
                  </div>
                );
              })}
            </div>
          )}
          <div className="flex gap-3">
            <motion.button whileTap={{ scale: 0.95 }} onClick={startExam}
              className="flex-1 flex items-center justify-center gap-2 py-3 gradient-primary text-primary-foreground rounded-2xl font-display font-bold shadow-card">
              <RotateCcw className="w-4 h-4" /> New Exam
            </motion.button>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => navigate("/")}
              className="flex-1 py-3 bg-muted text-foreground rounded-2xl font-display font-bold">
              Home
            </motion.button>
          </div>
        </div>
      </div>
    );
  }

  // Exam in progress
  return (
    <div className="pb-8">
      <div className="sticky top-0 z-30 bg-card/95 backdrop-blur-lg border-b border-border px-5 py-3" style={{ top: "calc(3.5rem + env(safe-area-inset-top, 0px))" }}>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-sm font-display font-bold ${
            timeLeft <= 300 ? "bg-destructive/15 text-destructive" : "bg-primary/10 text-primary"
          }`}>
            <Clock className="w-4 h-4" /> {formatTime(timeLeft)}
          </div>
          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full gradient-primary rounded-full transition-[width] duration-200 ease-out" style={{ width: `${(answeredCount / questions.length) * 100}%` }} />
          </div>
          <span className="text-xs font-display font-bold text-muted-foreground">{answeredCount}/{questions.length}</span>
          <button onClick={() => setPaused(!paused)} className="p-2 rounded-xl bg-muted text-muted-foreground">
            {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {paused && (
        <div className="fixed inset-0 z-50 bg-background/95 flex items-center justify-center">
          <div className="text-center">
            <Pause className="w-16 h-16 mx-auto text-primary mb-4" />
            <h2 className="font-display font-black text-2xl text-foreground mb-2">Exam Paused</h2>
            <p className="text-muted-foreground mb-6">Time remaining: {formatTime(timeLeft)}</p>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => setPaused(false)}
              className="px-8 py-3 gradient-primary text-primary-foreground rounded-2xl font-display font-bold shadow-card">
              <Play className="w-4 h-4 inline mr-2" /> Resume
            </motion.button>
          </div>
        </div>
      )}

      <div className="px-5 py-4 space-y-4">
        <div className="bg-card rounded-2xl p-5 shadow-card border border-border">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">Q{currentIndex + 1}</span>
            <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded-full">{question.category}</span>
            <button onClick={toggleFlag}
              className={`ml-auto p-1.5 rounded-lg transition-colors ${
                flagged.has(currentIndex) ? "bg-sunshine/20 text-sunshine" : "bg-muted text-muted-foreground"
              }`}>
              <Flag className="w-4 h-4" />
            </button>
          </div>
          <h3 className="font-display font-bold text-lg text-card-foreground mb-4">{question.question}</h3>
          <div className="flex flex-col gap-2.5">
            {question.options.map((option, i) => {
              const isSelected = answers[currentIndex] === i;
              return (
                <button key={i} onClick={() => handleAnswer(i)}
                  className={`w-full text-left p-3.5 rounded-xl font-body text-sm transition-colors border-2 will-change-transform ${
                    isSelected ? "bg-primary/10 text-primary border-primary" : "bg-muted text-foreground border-transparent"
                  }`}>
                  <span className="flex items-center gap-2">
                    <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${
                      isSelected ? "bg-primary text-primary-foreground" : "bg-background/50"
                    }`}>{String.fromCharCode(65 + i)}</span>
                    {option}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
            className="flex-1 py-3 bg-muted text-foreground rounded-2xl font-display font-bold disabled:opacity-30">
            ← Previous
          </button>
          {currentIndex < questions.length - 1 ? (
            <button onClick={() => setCurrentIndex(currentIndex + 1)}
              className="flex-1 py-3 gradient-primary text-primary-foreground rounded-2xl font-display font-bold shadow-card">
              Next →
            </button>
          ) : (
            <button onClick={submitExam}
              className="flex-1 py-3 gradient-warm text-secondary-foreground rounded-2xl font-display font-bold shadow-card">
              Submit Exam
            </button>
          )}
        </div>

        <div>
          <p className="text-xs font-display font-bold text-muted-foreground mb-2">Question Navigator</p>
          <div className="flex flex-wrap gap-1.5">
            {questions.map((_, i) => {
              const isCurrent = i === currentIndex;
              const isFlagged = flagged.has(i);
              const isAnswered = answers[i] !== undefined;
              return (
                <button key={i} onClick={() => setCurrentIndex(i)}
                  className={`w-8 h-8 rounded-lg text-[10px] font-bold transition-colors ${
                    isCurrent ? "gradient-primary text-primary-foreground shadow-card" :
                    isFlagged ? "bg-sunshine/20 text-sunshine border border-sunshine/30" :
                    isAnswered ? "bg-primary/15 text-primary" :
                    "bg-muted text-muted-foreground"
                  }`}>
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>

        {flagged.size > 0 && (
          <div className="bg-sunshine/10 border border-sunshine/30 rounded-2xl p-3">
            <p className="text-xs font-display font-bold text-sunshine flex items-center gap-1">
              <Flag className="w-3 h-3" /> {flagged.size} flagged for review
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MockExamPage;
