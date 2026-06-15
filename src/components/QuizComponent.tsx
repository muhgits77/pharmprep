import { useState, useEffect, useCallback, memo, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Trophy, Clock } from "lucide-react";
import type { QuizQuestion } from "@/data/studyData";
import confetti from "canvas-confetti";
import { useBadgeAwarder } from "@/hooks/useBadgeAwarder";

const QuizNotes = lazy(() => import("@/components/QuizNotes"));

interface QuizComponentProps {
  questions: QuizQuestion[];
  timed?: boolean;
  timePerQuestion?: number;
}

// Lightweight transition variants using GPU-friendly transforms
const slideIn = { opacity: 0, x: 30 };
const slideCenter = { opacity: 1, x: 0 };
const slideOut = { opacity: 0, x: -30 };
const transitionFast = { duration: 0.2, ease: "easeOut" as const };

/* ── Memoized answer option ── */
interface OptionProps {
  option: string;
  index: number;
  selected: number | null;
  correctIndex: number;
  onSelect: (i: number) => void;
}

const AnswerOption = memo(({ option, index, selected, correctIndex, onSelect }: OptionProps) => {
  let style = "bg-muted text-foreground border-2 border-transparent";
  if (selected !== null) {
    if (index === correctIndex) style = "bg-primary/15 text-primary border-2 border-primary";
    else if (index === selected && index !== correctIndex) style = "bg-destructive/15 text-destructive border-2 border-destructive";
  }
  return (
    <motion.button
      whileTap={selected === null ? { scale: 0.97 } : undefined}
      onClick={() => onSelect(index)}
      className={`w-full text-left p-3.5 rounded-xl font-body text-sm transition-colors select-text will-change-transform ${style}`}
    >
      <span className="flex items-center gap-2">
        <span className="w-6 h-6 flex items-center justify-center rounded-full bg-background/50 text-xs font-bold">
          {String.fromCharCode(65 + index)}
        </span>
        {option}
        {selected !== null && index === correctIndex && <CheckCircle2 className="w-4 h-4 ml-auto text-primary" />}
        {selected !== null && index === selected && index !== correctIndex && <XCircle className="w-4 h-4 ml-auto text-destructive" />}
      </span>
    </motion.button>
  );
});
AnswerOption.displayName = "AnswerOption";

/* ── Memoized results screen ── */
interface ResultsProps {
  score: number;
  total: number;
  onRestart: () => void;
}

const QuizResults = memo(({ score, total, onRestart }: ResultsProps) => {
  const percentage = Math.round((score / total) * 100);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-6 py-8"
    >
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200 }}>
        <Trophy className={`w-20 h-20 ${percentage >= 70 ? "text-sunshine" : "text-muted-foreground"}`} />
      </motion.div>
      <h2 className="font-display font-black text-3xl text-foreground">
        {percentage >= 90 ? "Outstanding! 🎉" : percentage >= 70 ? "Great job! 💪" : "Keep studying! 📚"}
      </h2>
      <div className="text-center">
        <p className="text-5xl font-display font-black text-primary">{percentage}%</p>
        <p className="text-muted-foreground mt-1">{score} of {total} correct</p>
      </div>
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={onRestart}
        className="flex items-center gap-2 px-6 py-3 gradient-primary text-primary-foreground rounded-2xl font-display font-bold shadow-card"
      >
        <RotateCcw className="w-4 h-4" /> Try Again
      </motion.button>
    </motion.div>
  );
});
QuizResults.displayName = "QuizResults";

/* ── Main quiz component ── */
const QuizComponent = ({ questions, timed = false, timePerQuestion = 30 }: QuizComponentProps) => {
  const { checkAndAwardQuizBadges } = useBadgeAwarder();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timePerQuestion);

  const question = questions[currentIndex];

  // Timer
  useEffect(() => {
    if (!timed || selected !== null || finished) return;
    setTimeLeft(timePerQuestion);
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          setSelected(-1);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentIndex, timed, selected, finished, timePerQuestion]);

  const handleSelect = useCallback((index: number) => {
    setSelected((prev) => {
      if (prev !== null) return prev;
      if (index === question.correctIndex) {
        setScore((s) => s + 1);
      }
      return index;
    });
  }, [question.correctIndex]);

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
      const finalScore = score + (selected === questions[currentIndex].correctIndex ? 1 : 0);
      const pct = Math.round((finalScore / questions.length) * 100);
      if (pct >= 80) {
        confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
      }
      checkAndAwardQuizBadges(finalScore, questions.length);
    }
  }, [currentIndex, questions, score, selected, checkAndAwardQuizBadges]);

  const handleRestart = useCallback(() => {
    setCurrentIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }, []);

  if (finished) {
    return <QuizResults score={score} total={questions.length} onRestart={handleRestart} />;
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Progress */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full gradient-primary rounded-full transition-[width] duration-200 ease-out"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
        <span className="text-sm font-display font-bold text-muted-foreground">{currentIndex + 1}/{questions.length}</span>
        {timed && (
          <span className={`text-sm font-display font-bold flex items-center gap-1 ${timeLeft <= 10 ? "text-destructive" : "text-muted-foreground"}`}>
            <Clock className="w-3.5 h-3.5" /> {timeLeft}s
          </span>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={question.id}
          initial={slideIn}
          animate={slideCenter}
          exit={slideOut}
          transition={transitionFast}
          className="bg-card rounded-2xl p-5 shadow-card border border-border will-change-transform"
        >
          <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">{question.category}</span>
          <h3 className="font-display font-bold text-lg mt-3 text-card-foreground select-text">{question.question}</h3>

          <div className="flex flex-col gap-2.5 mt-4">
            {question.options.map((option, i) => (
              <AnswerOption
                key={i}
                option={option}
                index={i}
                selected={selected}
                correctIndex={question.correctIndex}
                onSelect={handleSelect}
              />
            ))}
          </div>

          <AnimatePresence>
            {selected !== null && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4 p-3 bg-muted rounded-xl">
                <p className="text-sm text-muted-foreground select-text">
                  <span className="font-bold text-foreground">Explanation:</span>{" "}
                  {selected === -1 ? "⏰ Time's up! " : ""}{question.explanation}
                </p>
                <Suspense fallback={null}>
                  <QuizNotes questionId={String(question.id)} explanationText={question.explanation} />
                </Suspense>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {selected !== null && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleNext}
          className="flex items-center justify-center gap-2 w-full py-3.5 gradient-primary text-primary-foreground rounded-2xl font-display font-bold shadow-card will-change-transform"
        >
          {currentIndex < questions.length - 1 ? "Next Question" : "See Results"} <ArrowRight className="w-4 h-4" />
        </motion.button>
      )}
    </div>
  );
};

export default QuizComponent;
