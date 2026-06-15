import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronRight, Check, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { studyGuideTopics } from "@/data/studyData";
import HighlightableText from "@/components/HighlightableText";
import AiExplainModal from "@/components/AiExplainModal";

const colorMap: Record<string, string> = {
  coral: "bg-coral text-coral-foreground",
  sky: "bg-sky text-sky-foreground",
  primary: "bg-primary text-primary-foreground",
  lavender: "bg-lavender text-lavender-foreground",
  sunshine: "bg-sunshine text-sunshine-foreground",
};

const GuidesPage = () => {
  const navigate = useNavigate();
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [aiExplainQuery, setAiExplainQuery] = useState<{ title: string; query: string } | null>(null);

  const topic = studyGuideTopics.find((t) => t.id === selectedTopic);

  return (
    <div className="pb-8">
      <header className="px-5 pt-6 pb-4 flex items-center gap-3">
        <button
          onClick={() => (selectedTopic ? setSelectedTopic(null) : navigate("/"))}
          className="p-2 rounded-xl bg-muted text-muted-foreground"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display font-black text-xl text-foreground">
          {topic ? topic.title : "Study Guides"}
        </h1>
      </header>

      <AnimatePresence mode="wait">
        {!selectedTopic ? (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -20 }}
            className="px-5 space-y-3"
          >
            {studyGuideTopics.map((topic, i) => (
              <motion.button
                key={topic.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedTopic(topic.id)}
                className="w-full flex items-center gap-4 p-4 bg-card border border-border rounded-2xl shadow-card text-left"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${colorMap[topic.color] || "bg-muted"}`}>
                  {topic.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-foreground">{topic.title}</h3>
                  <p className="text-xs text-muted-foreground">{topic.items.length} topics</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </motion.button>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="px-5 space-y-2"
          >
            {topic?.items.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3 p-4 bg-card border border-border rounded-2xl"
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${colorMap[topic.color] || "bg-muted"}`}>
                  <Check className="w-3 h-3" />
                </div>
              <div className="flex-1 min-w-0">
                <HighlightableText
                  text={item}
                  contentType="guide"
                  contentId={`${topic.id}-${i}`}
                  className="text-sm font-body text-foreground leading-relaxed"
                />
              </div>
              <button
                onClick={() => setAiExplainQuery({ title: item.slice(0, 40), query: `Explain this pharmacy study topic in detail for PTCB/PTCE exam prep (current 2026 info): "${item}". Include key facts, mnemonics, and exam tips.` })}
                className="p-1.5 rounded-lg bg-primary/10 text-primary flex-shrink-0"
                title="AI Explain"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AiExplainModal
        open={!!aiExplainQuery}
        onClose={() => setAiExplainQuery(null)}
        title={aiExplainQuery?.title || ""}
        query={aiExplainQuery?.query || ""}
      />
    </div>
  );
};

export default GuidesPage;
