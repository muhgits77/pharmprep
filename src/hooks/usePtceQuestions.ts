import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { QuizQuestion } from "@/data/studyData";

export interface PtceQuestion {
  id: string;
  subject_area: string;
  question_text: string;
  options: string[];
  correct_answer: string;
  explanation: string;
  difficulty: string;
  textbook_reference: string | null;
}

// Map subject_area to QuizQuestion category
const CATEGORY_MAP: Record<string, string> = {
  "Medications": "Top Drugs",
  "Federal Requirements": "Pharmacy Law",
  "Patient Safety and Quality Assurance": "Patient Safety",
  "Order Entry and Processing": "Pharmacy Math",
};

export function ptceToQuizQuestion(q: PtceQuestion, index: number): QuizQuestion {
  const options = (q.options as unknown as string[]) || [];
  const correctIndex = options.findIndex(
    (o) => o.trim().toLowerCase() === q.correct_answer.trim().toLowerCase()
  );
  return {
    id: index + 1,
    question: q.question_text,
    options,
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
    explanation: q.explanation,
    category: CATEGORY_MAP[q.subject_area] || q.subject_area,
  };
}

interface UsePtceQuestionsOptions {
  subjectArea?: string;
  difficulty?: string;
  limit?: number;
  randomize?: boolean;
}

export function usePtceQuestions(opts: UsePtceQuestionsOptions = {}) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const fetch = async () => {
      setLoading(true);
      setError(null);
      try {
        // Get total count first
        const { count } = await supabase
          .from("ptce_questions")
          .select("*", { count: "exact", head: true });
        if (!cancelled) setTotalCount(count || 0);

        let query = supabase.from("ptce_questions").select("*");

        if (opts.subjectArea && opts.subjectArea !== "All") {
          // Map category names back to subject_area
          const reverseMap: Record<string, string> = {
            "Top Drugs": "Medications",
            "Pharmacy Law": "Federal Requirements",
            "Patient Safety": "Patient Safety and Quality Assurance",
            "Pharmacy Math": "Order Entry and Processing",
          };
          const mapped = reverseMap[opts.subjectArea] || opts.subjectArea;
          query = query.eq("subject_area", mapped);
        }

        if (opts.difficulty) {
          query = query.eq("difficulty", opts.difficulty);
        }

        query = query.limit(opts.limit || 1000);

        const { data, error: qError } = await query;
        if (qError) throw new Error(qError.message);
        if (cancelled) return;

        let raw = (data || []) as unknown as PtceQuestion[];
        if (opts.randomize !== false) {
          raw = raw.sort(() => Math.random() - 0.5);
        }

        setQuestions(raw.map((q, i) => ptceToQuizQuestion(q, i)));
      } catch (e: any) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetch();
    return () => { cancelled = true; };
  }, [opts.subjectArea, opts.difficulty, opts.limit]);

  return { questions, loading, error, totalCount };
}

// Build a weighted mock exam from Supabase
const DOMAIN_WEIGHTS: Record<string, number> = {
  "Medications": 0.35,
  "Federal Requirements": 0.1875,
  "Patient Safety and Quality Assurance": 0.2375,
  "Order Entry and Processing": 0.225,
};

export async function buildDynamicExam(totalQuestions = 90): Promise<QuizQuestion[]> {
  const { data, error } = await supabase
    .from("ptce_questions")
    .select("*")
    .limit(2000);

  if (error || !data) throw new Error(error?.message || "Failed to load questions");

  const allQ = (data as unknown as PtceQuestion[]).sort(() => Math.random() - 0.5);
  const byDomain: Record<string, PtceQuestion[]> = {};
  allQ.forEach((q) => {
    if (!byDomain[q.subject_area]) byDomain[q.subject_area] = [];
    byDomain[q.subject_area].push(q);
  });

  const exam: PtceQuestion[] = [];
  const usedIds = new Set<string>();

  for (const [domain, weight] of Object.entries(DOMAIN_WEIGHTS)) {
    const count = Math.round(totalQuestions * weight);
    const pool = byDomain[domain] || [];
    for (const q of pool) {
      if (exam.length >= totalQuestions) break;
      if (usedIds.has(q.id)) continue;
      if (exam.filter((e) => e.subject_area === domain).length >= count) break;
      exam.push(q);
      usedIds.add(q.id);
    }
  }

  // Fill remaining
  for (const q of allQ) {
    if (exam.length >= totalQuestions) break;
    if (!usedIds.has(q.id)) {
      exam.push(q);
      usedIds.add(q.id);
    }
  }

  return exam.sort(() => Math.random() - 0.5).map((q, i) => ptceToQuizQuestion(q, i));
}
