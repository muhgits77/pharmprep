import { useState, useMemo } from "react";
import { ArrowLeft, Clock, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import QuizComponent from "@/components/QuizComponent";
import { usePtceQuestions } from "@/hooks/usePtceQuestions";

const categories = ["All", "Top Drugs", "Pharmacy Law", "Pharmacy Math", "Patient Safety"];

const QuizPage = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("All");
  const [timed, setTimed] = useState(false);

  const { questions, loading, error } = usePtceQuestions({
    subjectArea: activeCategory,
    randomize: true,
  });

  return (
    <div className="pb-8">
      <header className="px-5 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => navigate("/")} className="p-2 rounded-xl bg-muted text-muted-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display font-black text-xl text-foreground flex-1">Practice Quiz</h1>
        <button onClick={() => setTimed(!timed)}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-display font-bold transition-colors ${
            timed ? "gradient-warm text-secondary-foreground" : "bg-muted text-muted-foreground"
          }`}>
          <Clock className="w-3.5 h-3.5" /> {timed ? "Timed" : "Untimed"}
        </button>
      </header>

      <div className="px-5 mb-5 flex gap-2 overflow-x-auto no-scrollbar">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-display font-bold whitespace-nowrap transition-colors ${
              activeCategory === cat ? "gradient-primary text-primary-foreground shadow-card" : "bg-muted text-muted-foreground"
            }`}>
            {cat}
          </button>
        ))}
      </div>

      <div className="px-5">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Loading questions...</span>
          </div>
        ) : error ? (
          <div className="text-center py-20 text-destructive">
            <p>Failed to load questions. Please try again.</p>
          </div>
        ) : questions.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <p>No questions available in this category.</p>
          </div>
        ) : (
          <QuizComponent key={`${activeCategory}-${timed}`} questions={questions} timed={timed} timePerQuestion={30} />
        )}
      </div>
    </div>
  );
};

export default QuizPage;
