import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Scale, ChevronDown, ChevronUp, MapPin, Sparkles, Search, Star, CheckCircle2, XCircle, RotateCcw, Trophy } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { federalLaws, stateLaws, allStates, popularStates } from "@/data/stateLaws";
import type { FederalLaw, StateTopic } from "@/data/stateLaws";
import { getQuestionsForState, type StateLawQuestion } from "@/data/stateLawQuizzes";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useBadgeAwarder } from "@/hooks/useBadgeAwarder";
import confetti from "canvas-confetti";
import HighlightableText from "@/components/HighlightableText";
import AiExplainModal from "@/components/AiExplainModal";

const FederalLawCard = ({ law, index, expanded, onToggle, onAiExplain }: { law: FederalLaw; index: number; expanded: boolean; onToggle: () => void; onAiExplain: () => void }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.04 }}
    className="bg-card border border-border rounded-2xl overflow-hidden shadow-card"
  >
    <button onClick={onToggle} className="w-full flex items-center justify-between p-4 text-left gap-2">
      <span className="text-xl flex-shrink-0">{law.emoji}</span>
      <div className="flex-1 min-w-0">
        <span className="font-display font-bold text-foreground text-sm block">{law.title}</span>
        {law.year !== "—" && <span className="text-xs text-muted-foreground">({law.year})</span>}
      </div>
      {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
    </button>
    <AnimatePresence>
      {expanded && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-border overflow-hidden">
          <div className="p-4 space-y-2">
            {law.bullets.map((b, j) => (
              <div key={j} className="flex items-start gap-2 text-sm font-body text-foreground leading-relaxed">
                <span className="flex-shrink-0 mt-0.5">{b.emoji || "•"}</span>
                <HighlightableText text={b.text} contentType="law" contentId={`federal-${law.title}-${j}`} />
              </div>
            ))}
            <div className="mt-3 p-3 bg-primary/10 border border-primary/20 rounded-xl">
              <p className="text-xs font-display font-bold text-primary flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Key PTCE Takeaway
              </p>
              <p className="text-sm font-body text-foreground mt-1">{law.keyTakeaway}</p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onAiExplain(); }}
              className="w-full mt-2 py-2 rounded-xl bg-gradient-to-r from-sky to-primary text-primary-foreground font-display font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> AI Explain This Law
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </motion.div>
);

const StateTopicCard = ({ topic, index, expanded, onToggle, onAiExplain }: { topic: StateTopic; index: number; expanded: boolean; onToggle: () => void; onAiExplain: () => void }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.04 }}
    className="bg-card border border-border rounded-2xl overflow-hidden shadow-card"
  >
    <button onClick={onToggle} className="w-full flex items-center justify-between p-4 text-left gap-2">
      <span className="text-xl flex-shrink-0">{topic.emoji}</span>
      <span className="font-display font-bold text-foreground text-sm flex-1">{topic.title}</span>
      {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
    </button>
    <AnimatePresence>
      {expanded && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-border overflow-hidden">
          <div className="p-4 space-y-2">
            {topic.bullets.map((b, j) => (
              <div key={j} className="flex items-start gap-2 text-sm font-body text-foreground leading-relaxed">
                <span className="flex-shrink-0 mt-0.5">{b.emoji || "•"}</span>
                <HighlightableText text={b.text} contentType="law" contentId={`state-${topic.title}-${j}`} />
              </div>
            ))}
            <div className="mt-3 p-3 bg-primary/10 border border-primary/20 rounded-xl">
              <p className="text-xs font-display font-bold text-primary flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Key PTCE Takeaway
              </p>
              <p className="text-sm font-body text-foreground mt-1">{topic.keyTakeaway}</p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onAiExplain(); }}
              className="w-full mt-2 py-2 rounded-xl bg-gradient-to-r from-sky to-primary text-primary-foreground font-display font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> AI Explain This Topic
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </motion.div>
);

/* ---- State Law Mini-Quiz ---- */
const StateLawQuiz = ({ state, questions, onComplete }: {
  state: string;
  questions: StateLawQuestion[];
  onComplete: (score: number, total: number) => void;
}) => {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = questions[idx];

  const handleSelect = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.correctIndex) {
      setScore((s) => s + 1);
      confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } });
    }
  };

  const handleNext = () => {
    if (idx < questions.length - 1) {
      setIdx((i) => i + 1);
      setSelected(null);
    } else {
      const finalScore = score + (selected === q.correctIndex ? 1 : 0);
      setFinished(true);
      onComplete(finalScore, questions.length);
      const pct = Math.round((finalScore / questions.length) * 100);
      if (pct >= 80) confetti({ particleCount: 200, spread: 100, origin: { y: 0.5 } });
    }
  };

  const restart = () => {
    setIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const finalScore = score + (selected === q?.correctIndex ? 1 : 0);
    const pct = Math.round((finalScore / questions.length) * 100);
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-card border border-border rounded-2xl p-5 shadow-card text-center">
        <Trophy className={`w-12 h-12 mx-auto mb-2 ${pct >= 70 ? "text-sunshine" : "text-muted-foreground"}`} />
        <p className="font-display font-black text-3xl text-primary">{pct}%</p>
        <p className="text-sm text-muted-foreground mb-1">{finalScore}/{questions.length} correct</p>
        <p className="font-display font-bold text-foreground mb-4">
          {pct >= 90 ? `${state} Law Expert! 🎉` : pct >= 70 ? "Great work! 💪" : "Keep studying! 📚"}
        </p>
        <motion.button whileTap={{ scale: 0.95 }} onClick={restart}
          className="flex items-center justify-center gap-2 w-full py-3 gradient-primary text-primary-foreground rounded-2xl font-display font-bold shadow-card">
          <RotateCcw className="w-4 h-4" /> Retry {state} Quiz
        </motion.button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
          <motion.div className="h-full gradient-primary rounded-full" animate={{ width: `${((idx + 1) / questions.length) * 100}%` }} />
        </div>
        <span className="text-xs font-display font-bold text-muted-foreground">{idx + 1}/{questions.length}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          className="bg-card border border-border rounded-2xl p-4 shadow-card">
          <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">{state} Law</span>
          <h4 className="font-display font-bold text-sm text-foreground mt-2 mb-3">{q.question}</h4>
          <div className="flex flex-col gap-2">
            {q.options.map((opt, i) => {
              let style = "bg-muted text-foreground border-2 border-transparent";
              if (selected !== null) {
                if (i === q.correctIndex) style = "bg-primary/15 text-primary border-2 border-primary";
                else if (i === selected) style = "bg-destructive/15 text-destructive border-2 border-destructive";
              }
              return (
                <motion.button key={i} whileTap={selected === null ? { scale: 0.97 } : {}} onClick={() => handleSelect(i)}
                  className={`w-full text-left p-3 rounded-xl font-body text-sm transition-all ${style}`}>
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 flex items-center justify-center rounded-full bg-background/50 text-xs font-bold">{String.fromCharCode(65 + i)}</span>
                    {opt}
                    {selected !== null && i === q.correctIndex && <CheckCircle2 className="w-4 h-4 ml-auto text-primary" />}
                    {selected !== null && i === selected && i !== q.correctIndex && <XCircle className="w-4 h-4 ml-auto text-destructive" />}
                  </span>
                </motion.button>
              );
            })}
          </div>
          <AnimatePresence>
            {selected !== null && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                className="mt-3 p-3 bg-muted rounded-xl">
                <p className="text-xs text-muted-foreground"><span className="font-bold text-foreground">Explanation:</span> {q.explanation}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {selected !== null && (
        <motion.button initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} whileTap={{ scale: 0.95 }} onClick={handleNext}
          className="w-full py-3 gradient-primary text-primary-foreground rounded-2xl font-display font-bold shadow-card">
          {idx < questions.length - 1 ? "Next Question →" : "See Results 🏆"}
        </motion.button>
      )}
    </div>
  );
};

const LawsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { checkAndAwardStateLawBadges, checkAndAwardQuizBadges } = useBadgeAwarder();
  const [selectedState, setSelectedState] = useState("Tennessee");
  const [expandedFederal, setExpandedFederal] = useState<number | null>(null);
  const [expandedState, setExpandedState] = useState<number | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<StateLawQuestion[]>([]);
  const [completedStates, setCompletedStates] = useState<Set<string>>(new Set());
  const [aiExplainQuery, setAiExplainQuery] = useState<{ title: string; query: string } | null>(null);

  const stateData = stateLaws.find((s) => s.state === selectedState);
  const stateQuestions = getQuestionsForState(selectedState);

  const filteredStates = allStates.filter((s) =>
    s.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const popularFiltered = filteredStates.filter((s) => popularStates.includes(s));
  const otherFiltered = filteredStates.filter((s) => !popularStates.includes(s));

  const startQuiz = () => {
    setQuizQuestions(getQuestionsForState(selectedState));
    setShowQuiz(true);
  };

  const handleQuizComplete = async (score: number, total: number) => {
    const newCompleted = new Set(completedStates);
    newCompleted.add(selectedState);
    setCompletedStates(newCompleted);

    if (user) {
      // Save progress
      await supabase.from("user_progress").upsert({
        user_id: user.id,
        module: "state_law",
        item_id: selectedState,
        score: Math.round((score / total) * 100),
        completed: true,
        attempts: 1,
        last_attempted_at: new Date().toISOString(),
      }, { onConflict: "user_id,module,item_id" });

      checkAndAwardQuizBadges(score, total);
      checkAndAwardStateLawBadges(selectedState, score, total, newCompleted.size);
    }
  };

  return (
    <div className="pb-8">
      <header className="px-5 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => navigate("/")} className="p-2 rounded-xl bg-muted text-muted-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display font-black text-xl text-foreground flex-1">
          <Scale className="w-5 h-5 inline mr-2" />Laws & Ethics
        </h1>
      </header>

      {/* Test Yourself CTA */}
      <div className="px-5 mb-5">
        <button
          onClick={() => navigate("/quiz")}
          className="w-full p-3 bg-primary text-primary-foreground rounded-2xl font-display font-bold text-sm flex items-center justify-center gap-2 shadow-card active:scale-[0.98] transition-transform"
        >
          📝 Test Yourself — Pharmacy Law Quiz
        </button>
      </div>

      {/* Federal Laws Section */}
      <div className="px-5 mb-6">
        <h2 className="font-display font-bold text-lg text-foreground mb-3 flex items-center gap-2">
          🇺🇸 Federal Pharmacy Law
        </h2>
        <div className="space-y-2">
          {federalLaws.map((law, i) => (
            <FederalLawCard
              key={i}
              law={law}
              index={i}
              expanded={expandedFederal === i}
              onToggle={() => setExpandedFederal(expandedFederal === i ? null : i)}
              onAiExplain={() => setAiExplainQuery({ title: law.title, query: `Explain this federal pharmacy law in detail for PTCB/PTCE exam prep (current 2026 info): "${law.title}" (${law.year}). Include: key provisions, enforcement, penalties, PTCE exam tips, and how it impacts pharmacy technicians daily.` })}
            />
          ))}
        </div>
      </div>

      {/* State selector */}
      <div className="px-5 mb-4">
        <h2 className="font-display font-bold text-lg text-foreground mb-3 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" /> State-Specific Laws
        </h2>
        <div className="relative">
          <button onClick={() => setShowDropdown(!showDropdown)}
            className="w-full flex items-center justify-between px-4 py-3 bg-card border border-border rounded-2xl font-display font-bold text-foreground">
            <span className="flex items-center gap-2">
              {selectedState}
              {selectedState === "Kentucky" && <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-bold">⭐ NEW</span>}
              {completedStates.has(selectedState) && <CheckCircle2 className="w-4 h-4 text-primary" />}
            </span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${showDropdown ? "rotate-180" : ""}`} />
          </button>
          <AnimatePresence>
            {showDropdown && (
              <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-2xl overflow-hidden shadow-elevated z-50 max-h-72 flex flex-col">
                <div className="p-2 border-b border-border">
                  <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-xl">
                    <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <input type="text" placeholder="Search states..." value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none w-full font-body" autoFocus />
                  </div>
                </div>
                <div className="overflow-y-auto flex-1">
                  {popularFiltered.length > 0 && (
                    <>
                      <div className="px-4 pt-2 pb-1">
                        <span className="text-[10px] font-display font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                          <Star className="w-3 h-3" /> Popular for Walgreens Techs
                        </span>
                      </div>
                      {popularFiltered.map((state) => (
                        <button key={state} onClick={() => { setSelectedState(state); setShowDropdown(false); setExpandedState(null); setSearchQuery(""); setShowQuiz(false); }}
                          className={`w-full text-left px-4 py-2.5 text-sm font-body transition-colors flex items-center gap-2 ${
                            selectedState === state ? "bg-primary/10 text-primary font-bold" : "text-foreground hover:bg-muted"
                          }`}>
                          {state}
                          {state === "Kentucky" && <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-bold">NEW</span>}
                          {completedStates.has(state) && <CheckCircle2 className="w-3.5 h-3.5 text-primary ml-auto" />}
                        </button>
                      ))}
                    </>
                  )}
                  {otherFiltered.length > 0 && (
                    <>
                      {popularFiltered.length > 0 && (
                        <div className="px-4 pt-2 pb-1 border-t border-border mt-1">
                          <span className="text-[10px] font-display font-bold text-muted-foreground uppercase tracking-wider">Other States</span>
                        </div>
                      )}
                      {otherFiltered.map((state) => (
                        <button key={state} onClick={() => { setSelectedState(state); setShowDropdown(false); setExpandedState(null); setSearchQuery(""); setShowQuiz(false); }}
                          className={`w-full text-left px-4 py-2.5 text-sm font-body transition-colors flex items-center gap-2 ${
                            selectedState === state ? "bg-primary/10 text-primary font-bold" : "text-foreground hover:bg-muted"
                          }`}>
                          {state}
                          {completedStates.has(state) && <CheckCircle2 className="w-3.5 h-3.5 text-primary ml-auto" />}
                        </button>
                      ))}
                    </>
                  )}
                  {filteredStates.length === 0 && (
                    <p className="px-4 py-3 text-sm text-muted-foreground font-body">No states found</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* State laws */}
      <div className="px-5 space-y-2 mb-4">
        {stateData?.topics.map((topic, i) => (
          <StateTopicCard
            key={i}
            topic={topic}
            index={i}
            expanded={expandedState === i}
            onToggle={() => setExpandedState(expandedState === i ? null : i)}
            onAiExplain={() => setAiExplainQuery({ title: topic.title, query: `Explain this state pharmacy law topic in detail for PTCB/PTCE exam prep (current 2026 info): "${topic.title}" for ${selectedState}. Include: key regulations, requirements, penalties, and how it differs from federal law.` })}
          />
        ))}
      </div>

      {/* State Quiz Section */}
      {stateQuestions.length > 0 && (
        <div className="px-5 mb-6">
          {!showQuiz ? (
            <motion.button whileTap={{ scale: 0.97 }} onClick={startQuiz}
              className="w-full p-3.5 gradient-warm text-secondary-foreground rounded-2xl font-display font-bold text-sm flex items-center justify-center gap-2 shadow-card">
              📝 Test Yourself on {selectedState} Laws ({stateQuestions.length} questions)
            </motion.button>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display font-bold text-foreground text-sm">📝 {selectedState} Law Quiz</h3>
                <button onClick={() => setShowQuiz(false)} className="text-xs text-muted-foreground font-body">Close ✕</button>
              </div>
              <StateLawQuiz state={selectedState} questions={quizQuestions} onComplete={handleQuizComplete} />
            </div>
          )}
        </div>
      )}

      {/* States mastered counter */}
      {completedStates.size > 0 && (
        <div className="px-5 mb-4">
          <div className="flex items-center gap-3 p-3 bg-primary/10 border border-primary/20 rounded-2xl">
            <Trophy className="w-5 h-5 text-primary" />
            <div className="flex-1">
              <p className="text-sm font-display font-bold text-foreground">States Mastered: {completedStates.size}/{allStates.length}</p>
              <div className="h-1.5 bg-muted rounded-full mt-1 overflow-hidden">
                <div className="h-full gradient-primary rounded-full transition-all" style={{ width: `${(completedStates.size / allStates.length) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pro tip */}
      <div className="px-5">
        <div className="p-4 bg-muted rounded-2xl border border-border">
          <p className="text-xs font-body text-muted-foreground leading-relaxed">
            ⚖️ <strong>Pro Tip:</strong> When federal and state laws conflict, always follow the <strong>stricter</strong> rule. This is a common PTCE question!
          </p>
        </div>
      </div>

      <AiExplainModal
        open={!!aiExplainQuery}
        onClose={() => setAiExplainQuery(null)}
        title={aiExplainQuery?.title || ""}
        query={aiExplainQuery?.query || ""}
      />
    </div>
  );
};

export default LawsPage;
