import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send, Bot, User, Sparkles, Loader2, Wand2, X, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type Msg = { role: "user" | "assistant"; content: string; isError?: boolean };

const quickPrompts = [
  "What's the difference between amoxicillin and augmentin?",
  "Explain the DEA schedules simply",
  "Help me with pharmacy math conversions",
  "Quiz me on top 200 drugs",
  "What should I focus on for PTCB?",
];

const quizTopics = [
  "Top 200 Drugs",
  "Federal Pharmacy Law",
  "Pharmacy Math",
  "Controlled Substances",
  "Sterile Compounding",
  "Drug Interactions",
  "High-Alert Medications",
  "Insulin Types",
  "Antibiotics",
  "Cardiovascular Drugs",
];

const AIChatPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [genTopic, setGenTopic] = useState("Top 200 Drugs");
  const [genCount, setGenCount] = useState(10);
  const [genType, setGenType] = useState<"quiz" | "flashcards">("quiz");
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/pharmacy-ai-chat`;

  const sendMessage = useCallback(
    async (messageText: string) => {
      if (!messageText.trim() || isLoading) return;

      const userMsg: Msg = { role: "user", content: messageText.trim() };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsLoading(true);

      const assistantMsg: Msg = { role: "assistant", content: "" };
      setMessages((prev) => [...prev, assistantMsg]);

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session?.access_token) {
          setMessages((prev) => [
            ...prev.slice(0, -1),
            { role: "assistant", content: "⚠️ Please sign in to use the AI Study Buddy.", isError: true },
          ]);
          setIsLoading(false);
          return;
        }

        abortRef.current = new AbortController();

        const resp = await fetch(CHAT_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ messages: [...messages, userMsg] }),
          signal: abortRef.current.signal,
        });

        if (resp.status === 429) {
          throw new Error("Rate limit reached. Please wait a moment.");
        }
        if (resp.status === 402) {
          throw new Error("AI credits exhausted. Please add more credits.");
        }
        if (!resp.ok || !resp.body) {
          throw new Error("Failed to connect to AI.");
        }

        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          let boundary: number;
          while ((boundary = buffer.indexOf("\n")) !== -1) {
            const line = buffer.slice(0, boundary).trim();
            buffer = buffer.slice(boundary + 1);

            if (!line || line.startsWith(":")) continue;
            if (!line.startsWith("data: ")) continue;

            const data = line.slice(6).trim();
            if (data === "[DONE]") break;

            try {
              const parsed = JSON.parse(data);
              const delta = parsed.choices?.[0]?.delta?.content ?? "";
              if (delta) {
                setMessages((prev) => {
                  const last = prev[prev.length - 1];
                  if (last?.role === "assistant") {
                    return [...prev.slice(0, -1), { ...last, content: last.content + delta }];
                  }
                  return prev;
                });
              }
            } catch {}
          }
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          setMessages((prev) => [
            ...prev.slice(0, -1),
            { role: "assistant", content: `⚠️ ${err.message || "Something went wrong."}`, isError: true },
          ]);
        }
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [messages, isLoading],
  );

  const handleGenerate = () => {
    const prompt =
      genType === "quiz"
        ? `Generate ${genCount} PTCE-style multiple-choice quiz questions about "${genTopic}". Each question should have 4 options (A-D), clearly mark the correct answer, and include a brief explanation. Format them nicely with numbers.`
        : `Generate ${genCount} flashcards about "${genTopic}" for PTCE exam prep. Format each as:\n**Front:** [question]\n**Back:** [answer with details]\nMake them high-yield and exam-relevant.`;

    setShowGenerator(false);
    sendMessage(prompt);
    toast.success(`Generating ${genCount} ${genType === "quiz" ? "questions" : "flashcards"}...`);
  };

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Header */}
      <header className="px-4 sm:px-6 py-3 flex items-center gap-3 border-b border-border/50 bg-card/80 backdrop-blur-sm flex-shrink-0">
        <button onClick={() => navigate("/")} className="p-2 rounded-xl hover:bg-muted/50 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="font-bold text-lg sm:text-xl flex items-center gap-2">
            <Bot className="w-5 h-5 text-primary" />
            AI Study Buddy
          </h1>
          <p className="text-xs text-muted-foreground">Your pharmacy exam copilot</p>
        </div>
        <button
          onClick={() => setShowGenerator(!showGenerator)}
          className={`p-2.5 rounded-xl transition-all ${
            showGenerator ? "bg-primary text-primary-foreground shadow-md" : "bg-muted hover:bg-muted/80"
          }`}
        >
          <Wand2 className="w-5 h-5" />
        </button>
      </header>

      {/* Generator Panel */}
      <AnimatePresence>
        {showGenerator && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-border/50 bg-card/90 backdrop-blur-sm"
          >
            <div className="px-4 sm:px-6 py-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" /> Generate Content
                </h3>
                <button onClick={() => setShowGenerator(false)} className="p-1.5 rounded-lg hover:bg-muted/50">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Type Toggle */}
              <div className="flex gap-2 bg-muted/50 p-1 rounded-xl">
                <button
                  onClick={() => setGenType("quiz")}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                    genType === "quiz" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  🧪 Quiz
                </button>
                <button
                  onClick={() => setGenType("flashcards")}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                    genType === "flashcards" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  🃏 Flashcards
                </button>
              </div>

              {/* Topic */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Topic</label>
                <div className="flex flex-wrap gap-2">
                  {quizTopics.map((t) => (
                    <button
                      key={t}
                      onClick={() => setGenTopic(t)}
                      className={`px-3 py-1.5 text-xs rounded-full font-medium transition-all ${
                        genTopic === t
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "bg-muted/60 text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Count */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Number of items</label>
                <div className="flex gap-2">
                  {[5, 10, 15, 20].map((n) => (
                    <button
                      key={n}
                      onClick={() => setGenCount(n)}
                      className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                        genCount === n ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted/60 hover:bg-muted"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full rounded-xl py-5 text-base font-bold shadow-md disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4 mr-2" /> Generate {genCount}{" "}
                    {genType === "quiz" ? "Questions" : "Flashcards"}
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4 pb-20">
        {messages.length === 0 && !showGenerator && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-10">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-2xl flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-indigo-500" />
            </div>
            <h2 className="text-xl font-bold mb-2">Ask me anything about pharmacy!</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Drug info • Calculations • Laws • Study tips • PTCE prep
            </p>
            <p className="text-xs font-medium text-primary">
              💡 Tap the ✨ wand to generate custom quizzes & flashcards!
            </p>
          </motion.div>
        )}

        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/30 to-purple-600/30 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-4 h-4 text-indigo-500" />
              </div>
            )}

            <div
              className={`max-w-[85%] sm:max-w-[70%] p-3.5 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-br-none"
                  : "bg-card border border-border/50 rounded-bl-none shadow-sm"
              }`}
            >
              {msg.isError ? (
                <div className="flex items-center gap-2 text-destructive">
                  <span>{msg.content}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => sendMessage(messages[messages.length - 2]?.content || "")}
                    className="h-6 px-2 text-xs"
                  >
                    <RefreshCw className="w-3 h-3 mr-1" /> Retry
                  </Button>
                </div>
              ) : (
                <ReactMarkdown>
                  {msg.content}
                </ReactMarkdown>
              )}
            </div>

            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center flex-shrink-0 mt-1">
                <User className="w-4 h-4 text-white" />
              </div>
            )}
          </motion.div>
        ))}

        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/30 to-purple-600/30 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="bg-card border border-border/50 rounded-2xl rounded-bl-none p-3.5">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Thinking...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className="px-4 sm:px-6 py-4 bg-card/95 backdrop-blur-lg border-t border-border flex-shrink-0 safe-area-inset-bottom">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-2 max-w-4xl mx-auto"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about pharmacy... (e.g. 'Quiz me on antibiotics')"
            disabled={isLoading}
            className="flex-1 px-4 py-3 bg-muted border border-border rounded-2xl text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-60"
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl shadow-lg disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </form>
      </div>
    </div>
  );
};

export default AIChatPage;
