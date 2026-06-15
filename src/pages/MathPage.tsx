import { useState, useMemo, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Lightbulb, ChevronRight, RotateCcw, Trophy, CheckCircle2, XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { mathProblems, mathCategories } from "@/data/mathProblems";
import confetti from "canvas-confetti";
import { useBadgeAwarder } from "@/hooks/useBadgeAwarder";

const difficultyColors: Record<string, string> = {
  Easy: "bg-mint text-mint-foreground",
  Medium: "bg-sunshine text-sunshine-foreground",
  Hard: "bg-coral text-coral-foreground",
};

const transitionFast = { duration: 0.2, ease: "easeOut" as const };

/* ── Memoized answer option ── */
interface MathOptionProps {
  option: string;
  index: number;
  selected: number | null;
  correctIndex: number;
  onSelect: (i: number) => void;
}

const MathAnswerOption = memo(({ option, index, selected, correctIndex, onSelect }: MathOptionProps) => {
  let style = "bg-muted text-foreground border-2 border-transparent";
  if (selected !== null) {
    if (index === correctIndex) style = "bg-primary/15 text-primary border-2 border-primary";
    else if (index === selected) style = "bg-destructive/15 text-destructive border-2 border-destructive";
  }
  return (
    <motion.button
      whileTap={selected === null ? { scale: 0.97 } : undefined}
      onClick={() => onSelect(index)}
      className={`w-full text-left p-3.5 rounded-xl font-body text-sm transition-colors will-change-transform ${style}`}
    >
      <span className="flex items-center gap-2">
        <span className="w-6 h-6 flex items-center justify-center rounded-full bg-background/50 text-xs font-bold">{String.fromCharCode(65 + index)}</span>
        {option}
        {selected !== null && index === correctIndex && <CheckCircle2 className="w-4 h-4 ml-auto text-primary" />}
        {selected !== null && index === selected && index !== correctIndex && <XCircle className="w-4 h-4 ml-auto text-destructive" />}
      </span>
    </motion.button>
  );
});
MathAnswerOption.displayName = "MathAnswerOption";

const MathPage = () => {
  const navigate = useNavigate();
  const { checkAndAwardMathBadge } = useBadgeAwarder();
  const [activeCategory, setActiveCategory] = useState("All");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return mathProblems;
    return mathProblems.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const problem = filtered[currentIndex];

  const handleSelect = useCallback((index: number) => {
    setSelected((prev) => {
      if (prev !== null) return prev;
      setShowSteps(true);
      if (index === problem.correctIndex) {
        setScore((s) => s + 1);
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
      }
      return index;
    });
  }, [problem?.correctIndex]);

  const handleNext = useCallback(() => {
    if (currentIndex < filtered.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelected(null);
      setShowHint(false);
      setShowSteps(false);
    } else {
      setFinished(true);
      checkAndAwardMathBadge(score + (selected === problem.correctIndex ? 1 : 0), filtered.length);
    }
  }, [currentIndex, filtered.length, score, selected, problem?.correctIndex, checkAndAwardMathBadge]);

  const handleRestart = useCallback(() => {
    setCurrentIndex(0);
    setSelected(null);
    setShowHint(false);
    setShowSteps(false);
    setScore(0);
    setFinished(false);
  }, []);

  const handleCategoryChange = useCallback((cat: string) => {
    setActiveCategory(cat);
    setCurrentIndex(0);
    setSelected(null);
    setShowHint(false);
    setShowSteps(false);
  }, []);

  if (finished) {
    const pct = Math.round((score / filtered.length) * 100);
    return (
      <div className="pb-8">
        <header className="px-5 pt-6 pb-4 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="p-2 rounded-xl bg-muted text-muted-foreground"><ArrowLeft className="w-5 h-5" /></button>
          <h1 className="font-display font-black text-xl text-foreground">Math Results</h1>
        </header>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-6 py-8 px-5">
          <Trophy className={`w-20 h-20 ${pct >= 70 ? "text-sunshine" : "text-muted-foreground"}`} />
          <h2 className="font-display font-black text-3xl text-foreground">
            {pct >= 90 ? "Math Genius! 🧮" : pct >= 70 ? "Great Work! 💪" : "Keep Practicing! 📐"}
          </h2>
          <p className="text-5xl font-display font-black text-primary">{pct}%</p>
          <p className="text-muted-foreground">{score} of {filtered.length} correct</p>
          <motion.button whileTap={{ scale: 0.95 }} onClick={handleRestart}
            className="flex items-center gap-2 px-6 py-3 gradient-primary text-primary-foreground rounded-2xl font-display font-bold shadow-card">
            <RotateCcw className="w-4 h-4" /> Try Again
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pb-8">
      <header className="px-5 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => navigate("/")} className="p-2 rounded-xl bg-muted text-muted-foreground"><ArrowLeft className="w-5 h-5" /></button>
        <h1 className="font-display font-black text-xl text-foreground flex-1">Pharmacy Math</h1>
      </header>

      <div className="px-5 mb-5 flex gap-2 overflow-x-auto no-scrollbar">
        {mathCategories.map((cat) => (
          <button key={cat} onClick={() => handleCategoryChange(cat)}
            className={`px-4 py-2 rounded-full text-sm font-display font-bold whitespace-nowrap transition-colors ${
              activeCategory === cat ? "gradient-primary text-primary-foreground shadow-card" : "bg-muted text-muted-foreground"
            }`}>
            {cat}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="px-5 space-y-4">
          {/* Progress – plain div instead of motion.div to avoid re-animating */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full gradient-primary rounded-full transition-[width] duration-200 ease-out"
                style={{ width: `${((currentIndex + 1) / filtered.length) * 100}%` }}
              />
            </div>
            <span className="text-sm font-display font-bold text-muted-foreground">{currentIndex + 1}/{filtered.length}</span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={problem.id}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={transitionFast}
              className="bg-card rounded-2xl p-5 shadow-card border border-border will-change-transform"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">{problem.category}</span>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${difficultyColors[problem.difficulty]}`}>{problem.difficulty}</span>
              </div>

              <h3 className="font-display font-bold text-lg text-card-foreground mb-4">{problem.question}</h3>

              {/* Hint */}
              {!showSteps && (
                <button onClick={() => setShowHint(!showHint)}
                  className="flex items-center gap-2 text-sm text-sunshine font-display font-bold mb-4">
                  <Lightbulb className="w-4 h-4" /> {showHint ? "Hide Hint" : "Show Hint"}
                </button>
              )}
              <AnimatePresence>
                {showHint && !showSteps && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                    className="p-3 bg-sunshine/10 border border-sunshine/30 rounded-xl mb-4">
                    <p className="text-sm text-foreground font-body">💡 {problem.hint}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Options */}
              <div className="flex flex-col gap-2.5">
                {problem.options.map((option, i) => (
                  <MathAnswerOption
                    key={i}
                    option={option}
                    index={i}
                    selected={selected}
                    correctIndex={problem.correctIndex}
                    onSelect={handleSelect}
                  />
                ))}
              </div>

              {/* Step-by-step solution */}
              <AnimatePresence>
                {showSteps && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4 p-4 bg-muted rounded-xl space-y-2">
                    <p className="text-xs font-display font-bold text-primary">Step-by-Step Solution</p>
                    {problem.steps.map((step, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }}
                        className="flex items-start gap-2">
                        <span className="w-5 h-5 flex-shrink-0 rounded-full gradient-primary text-primary-foreground text-xs flex items-center justify-center font-bold">{i + 1}</span>
                        <p className="text-sm text-foreground font-body">{step}</p>
                      </motion.div>
                    ))}
                    <p className="text-sm font-display font-bold text-primary mt-2">Answer: {problem.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>

          {selected !== null && (
            <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} whileTap={{ scale: 0.95 }} onClick={handleNext}
              className="flex items-center justify-center gap-2 w-full py-3.5 gradient-primary text-primary-foreground rounded-2xl font-display font-bold shadow-card will-change-transform">
              {currentIndex < filtered.length - 1 ? "Next Problem" : "See Results"} <ChevronRight className="w-4 h-4" />
            </motion.button>
          )}
        </div>
      ) : (
        <p className="text-center text-muted-foreground mt-10">No problems in this category yet!</p>
      )}
    </div>
  );
};

export default MathPage;
