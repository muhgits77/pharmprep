import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, X, Sparkles, RefreshCw } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface AiExplainModalProps {
  open: boolean;
  onClose: () => void;
  query: string;
  title: string;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/pharmacy-ai-chat`;

const AiExplainModal = ({ open, onClose, query, title }: AiExplainModalProps) => {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const hasRun = useRef(false);

  const fetchExplanation = useCallback(async () => {
    if (!query) return;

    setLoading(true);
    setError(null);
    setContent("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error("Please sign in to use AI Explain.");
      }

      abortRef.current = new AbortController();
      const response = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ messages: [{ role: "user", content: query }] }),
        signal: abortRef.current.signal,
      });

      if (response.status === 429) {
        throw new Error("Rate limit reached. Please try again in a moment.");
      }
      if (response.status === 402) {
        throw new Error("AI credits exhausted. Please add more credits.");
      }

      if (!response.ok || !response.body) {
        throw new Error("Failed to start AI response stream.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        let boundary: number;
        while ((boundary = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, boundary).trim();
          buffer = buffer.slice(boundary + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line || line.startsWith(":")) continue;
          if (!line.startsWith("data: ")) continue;

          const data = line.slice(6).trim();

          if (data === "[DONE]") break;

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta?.content ?? "";

            if (delta) {
              accumulated += delta;
              setContent(accumulated);
            }
          } catch {
            console.warn("Skipped malformed SSE chunk");
          }
        }
      }
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }, [query]);

  useEffect(() => {
    if (open && !hasRun.current && query) {
      hasRun.current = true;
      fetchExplanation();
    }
  }, [open, query, fetchExplanation]);

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      setContent("");
      setError(null);
      setLoading(false);

      hasRun.current = false;
    }
  }, [open]);

  useEffect(() => {
    if (content && scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [content]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            className="fixed inset-x-0 bottom-0 z-[60] bg-gradient-to-b from-gray-950 to-black rounded-t-3xl border-t border-gray-800 shadow-2xl max-h-[88vh] flex flex-col"
            style={{ paddingBottom: `env(safe-area-inset-bottom)` }}
          >
            <div className="p-4 border-b border-gray-800 flex items-center gap-3 flex-shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500/20 to-indigo-600/20 border border-sky-500/30 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-sky-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-base text-white truncate">{title}</h3>
                <p className="text-xs text-gray-400">PharmPrep AI • Educational only</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-800/60">
                <X className="w-5 h-5 text-gray-300" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-5">
              {error ? (
                <div className="text-center py-10">
                  <p className="text-red-400 mb-4">{error}</p>
                  <button
                    onClick={fetchExplanation}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-xl text-white text-sm"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              ) : content ? (
                <div className="prose prose-sm prose-invert max-w-none">
                  <ReactMarkdown>{content}</ReactMarkdown>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400">
                  <Loader2 className="w-8 h-8 animate-spin text-sky-400" />
                  <span>Generating explanation...</span>
                </div>
              )}
              {loading && content && (
                <div className="flex items-center gap-2 mt-4 text-xs text-gray-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Continuing...</span>
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t border-gray-800 text-center text-xs text-gray-500">
              AI content for study purposes only – verify with official sources.
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AiExplainModal;
