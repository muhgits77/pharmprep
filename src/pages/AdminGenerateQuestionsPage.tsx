import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, Database, Sparkles, CheckCircle2, AlertCircle, PieChart, Layers } from "lucide-react";
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { ptce2026Questions } from "@/data/ptceQuestions2026";
import { expandedFlashcards } from "@/data/flashcardsExpanded";

const FLASHCARD_CATEGORIES = [
  "Top Drugs",
  "Pharmacology",
  "Pharmacy Law",
  "Patient Safety",
  "Pharmacy Math",
  "Medication Safety",
];

const SUBJECT_AREAS = [
  "Medications",
  "Federal Requirements",
  "Patient Safety and Quality Assurance",
  "Order Entry and Processing",
];

const CATEGORY_MAP: Record<string, string> = {
  "Top Drugs": "Medications",
  "Pharmacology": "Medications",
  "Pharmacy Law": "Federal Requirements",
  "Patient Safety": "Patient Safety and Quality Assurance",
  "Pharmacy Math": "Order Entry and Processing",
  "Medication Safety": "Patient Safety and Quality Assurance",
};

const PIE_COLORS = ["hsl(142,71%,45%)", "hsl(217,91%,60%)", "hsl(38,92%,50%)", "hsl(280,68%,60%)"];

export default function AdminGenerateQuestionsPage() {
  const { user } = useAuth();
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [domainCounts, setDomainCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [batchSize, setBatchSize] = useState("30");
  const [targetDomain, setTargetDomain] = useState<string>("all");
  const [log, setLog] = useState<string[]>([]);
  // Flashcard state
  const [flashcardCount, setFlashcardCount] = useState<number | null>(null);
  const [flashcardBatchSize, setFlashcardBatchSize] = useState("30");
  const [flashcardCategory, setFlashcardCategory] = useState<string>("all");
  const [flashcardLoading, setFlashcardLoading] = useState(false);
  const [flashcardSeeding, setFlashcardSeeding] = useState(false);

  const addLog = (msg: string) => setLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const fetchStats = async () => {
    const { count } = await supabase
      .from("ptce_questions")
      .select("*", { count: "exact", head: true });
    setTotalCount(count ?? 0);

    const { count: fcCount } = await supabase
      .from("flashcards")
      .select("*", { count: "exact", head: true });
    setFlashcardCount(fcCount ?? 0);

    // Fetch domain breakdown
    const { data } = await supabase.from("ptce_questions").select("subject_area");
    if (data) {
      const counts: Record<string, number> = {};
      SUBJECT_AREAS.forEach(a => counts[a] = 0);
      data.forEach((row: any) => {
        if (counts[row.subject_area] !== undefined) counts[row.subject_area]++;
      });
      setDomainCounts(counts);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-destructive" />
            <p className="text-lg font-semibold">Authentication Required</p>
            <p className="text-muted-foreground mt-2">Please log in to access the admin panel.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const seedExistingQuestions = async () => {
    setSeeding(true);
    addLog("Starting seed of existing questions...");
    try {
      // Map quiz questions
      const quizMapped = ptce2026Questions.map(q => ({
        subject_area: CATEGORY_MAP[q.category] || "Medications",
        question_text: q.question,
        options: q.options,
        correct_answer: q.options[q.correctIndex],
        explanation: q.explanation,
        difficulty: "medium" as const,
        textbook_reference: null,
      }));
      addLog(`Mapped ${quizMapped.length} quiz questions`);

      // Map flashcards
      const flashcardsMapped = expandedFlashcards.map(f => ({
        subject_area: CATEGORY_MAP[f.category] || "Medications",
        question_text: f.question,
        options: [f.answer.split("—")[0]?.trim() || f.answer.slice(0, 50), "Incorrect option A", "Incorrect option B", "Incorrect option C"],
        correct_answer: f.answer.split("—")[0]?.trim() || f.answer.slice(0, 50),
        explanation: f.answer,
        difficulty: "medium" as const,
        textbook_reference: null,
      }));
      addLog(`Mapped ${flashcardsMapped.length} flashcards`);

      const allQuestions = [...quizMapped, ...flashcardsMapped];

      // Fetch existing question texts for dedup
      const { data: existing } = await supabase.from("ptce_questions").select("question_text").limit(3000);
      const existingTexts = new Set((existing || []).map((q: any) => q.question_text.toLowerCase().trim()));

      const unique = allQuestions.filter(q => !existingTexts.has(q.question_text.toLowerCase().trim()));
      addLog(`${allQuestions.length - unique.length} duplicates skipped, ${unique.length} new to insert`);

      if (unique.length === 0) {
        addLog("✅ All questions already exist in the database.");
        toast.info("All questions already seeded.");
        setSeeding(false);
        fetchStats();
        return;
      }

      let inserted = 0;
      for (let i = 0; i < unique.length; i += 50) {
        const batch = unique.slice(i, i + 50);
        const { error } = await supabase.from("ptce_questions").insert(batch);
        if (error) {
          addLog(`Error batch ${Math.floor(i / 50) + 1}: ${error.message}`);
        } else {
          inserted += batch.length;
          addLog(`Inserted batch ${Math.floor(i / 50) + 1}: ${batch.length} (total: ${inserted})`);
        }
      }

      addLog(`✅ Seed complete! Inserted ${inserted} new questions.`);
      toast.success(`Seeded ${inserted} questions!`);
      fetchStats();
    } catch (e: any) {
      addLog(`❌ Error: ${e.message}`);
      toast.error("Seed failed: " + e.message);
    } finally {
      setSeeding(false);
    }
  };

  const generateBatch = async (size?: number) => {
    const bs = size || parseInt(batchSize);
    setLoading(true);
    addLog(`Generating ${bs} questions${targetDomain !== "all" ? ` in ${targetDomain}` : ""}...`);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const body: any = { batch_size: bs };
      if (targetDomain !== "all") body.target_domain = targetDomain;

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-ptce-batch`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify(body),
        }
      );

      const result = await response.json();
      if (!response.ok) {
        addLog(`❌ Error: ${result.error}`);
        toast.error(result.error || "Generation failed");
        return;
      }

      addLog(`✅ Inserted: ${result.inserted}, Rejected: ${result.rejected}, Total: ${result.total_in_table}`);
      toast.success(`Generated ${result.inserted} new questions! Total: ${result.total_in_table}`);
      setTotalCount(result.total_in_table);
      fetchStats();
    } catch (e: any) {
      addLog(`❌ Error: ${e.message}`);
      toast.error("Generation failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  // ─── Flashcard Seed ───
  const seedFlashcards = async () => {
    setFlashcardSeeding(true);
    addLog("Starting seed of existing flashcards...");
    try {
      const mapped = expandedFlashcards.map(f => ({
        category: f.category,
        question: f.question,
        answer: f.answer,
        difficulty: "medium" as const,
      }));
      addLog(`Mapped ${mapped.length} flashcards`);

      const { data: existing } = await supabase.from("flashcards").select("question").limit(3000);
      const existingTexts = new Set((existing || []).map((q: any) => q.question.toLowerCase().trim()));
      const unique = mapped.filter(q => !existingTexts.has(q.question.toLowerCase().trim()));
      addLog(`${mapped.length - unique.length} duplicates skipped, ${unique.length} new to insert`);

      if (unique.length === 0) {
        addLog("✅ All flashcards already exist in the database.");
        toast.info("All flashcards already seeded.");
        setFlashcardSeeding(false);
        fetchStats();
        return;
      }

      let inserted = 0;
      for (let i = 0; i < unique.length; i += 50) {
        const batch = unique.slice(i, i + 50);
        const { error } = await supabase.from("flashcards").insert(batch);
        if (error) {
          addLog(`Error batch ${Math.floor(i / 50) + 1}: ${error.message}`);
        } else {
          inserted += batch.length;
          addLog(`Inserted flashcard batch ${Math.floor(i / 50) + 1}: ${batch.length} (total: ${inserted})`);
        }
      }

      addLog(`✅ Flashcard seed complete! Inserted ${inserted} new flashcards.`);
      toast.success(`Seeded ${inserted} flashcards!`);
      fetchStats();
    } catch (e: any) {
      addLog(`❌ Error: ${e.message}`);
      toast.error("Flashcard seed failed: " + e.message);
    } finally {
      setFlashcardSeeding(false);
    }
  };

  // ─── Flashcard AI Generate ───
  const generateFlashcardBatch = async (size?: number) => {
    const bs = size || parseInt(flashcardBatchSize);
    setFlashcardLoading(true);
    addLog(`Generating ${bs} flashcards${flashcardCategory !== "all" ? ` in ${flashcardCategory}` : ""}...`);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const body: any = { batch_size: bs };
      if (flashcardCategory !== "all") body.target_category = flashcardCategory;

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-flashcard-batch`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify(body),
        }
      );

      const result = await response.json();
      if (!response.ok) {
        addLog(`❌ Error: ${result.error}`);
        toast.error(result.error || "Flashcard generation failed");
        return;
      }

      addLog(`✅ Flashcards inserted: ${result.inserted}, Rejected: ${result.rejected}, Total: ${result.total_in_table}`);
      toast.success(`Generated ${result.inserted} new flashcards! Total: ${result.total_in_table}`);
      setFlashcardCount(result.total_in_table);
      fetchStats();
    } catch (e: any) {
      addLog(`❌ Error: ${e.message}`);
      toast.error("Flashcard generation failed: " + e.message);
    } finally {
      setFlashcardLoading(false);
    }
  };

  const pieData = SUBJECT_AREAS.map((area, i) => ({
    name: area,
    value: domainCounts[area] || 0,
    color: PIE_COLORS[i],
  }));

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Database className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">PharmPrep Question Bank Admin</h1>
          <p className="text-muted-foreground text-sm">Logged in as: {user.email}</p>
        </div>
      </div>

      {/* Success banner */}
      {(totalCount ?? 0) >= 2000 && (
        <Card className="border-green-500/30 bg-green-50 dark:bg-green-950/20">
          <CardContent className="pt-4 pb-4">
            <p className="text-green-700 dark:text-green-400 font-bold text-center">
              ✅ {totalCount}+ questions live in database • Quizzes &amp; Mocks now fully dynamic • Ready for unlimited randomized mocks!
            </p>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Questions in Database</p>
              <p className="text-4xl font-bold text-primary">{totalCount ?? "..."}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Flashcards in Database</p>
              <p className="text-4xl font-bold text-primary">{flashcardCount ?? "..."}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Q Progress</p>
              <p className="text-4xl font-bold">
                {totalCount !== null ? `${Math.min(100, Math.round((totalCount / 2000) * 100))}%` : "..."}
              </p>
            </div>
          </div>
          {totalCount !== null && (
            <div className="w-full bg-muted rounded-full h-3">
              <div className="bg-primary h-3 rounded-full transition-all" style={{ width: `${Math.min(100, (totalCount / 2000) * 100)}%` }} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Domain Breakdown Pie Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="w-5 h-5" />
            Domain Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <ResponsiveContainer width="100%" height={250}>
              <RechartsPie>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => [value, "Questions"]} />
                <Legend />
              </RechartsPie>
            </ResponsiveContainer>
            <div className="space-y-2">
              {pieData.map((d, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-foreground font-medium">{d.name}</span>
                  </div>
                  <span className="font-bold text-muted-foreground">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seed Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            Step 1: Seed Existing Questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Import ~{ptce2026Questions.length} quiz questions + ~{expandedFlashcards.length} flashcards. Skips duplicates automatically.
          </p>
          <Button onClick={seedExistingQuestions} disabled={seeding} variant="outline">
            {seeding ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Seeding...</> : "Seed Existing Questions"}
          </Button>
        </CardContent>
      </Card>

      {/* Generate Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            Step 2: Generate New Questions (AI)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Batch Size</label>
              <Input type="number" value={batchSize} onChange={e => setBatchSize(e.target.value)} min={5} max={50} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Target Domain</label>
              <Select value={targetDomain} onValueChange={setTargetDomain}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Domains (balanced)</SelectItem>
                  {SUBJECT_AREAS.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => generateBatch()} disabled={loading}>
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : `Generate ${batchSize} Questions`}
            </Button>
            <Button onClick={() => generateBatch(10)} disabled={loading} variant="outline">
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /></> : "Test Generate Batch of 10"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ═══ FLASHCARD SECTION ═══ */}
      <div className="flex items-center gap-3 pt-4">
        <Layers className="w-7 h-7 text-primary" />
        <h2 className="text-xl font-bold">Flashcard Bank</h2>
      </div>

      {/* Seed Flashcards */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            Seed Existing Flashcards
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Import ~{expandedFlashcards.length} flashcards from static data. Skips duplicates automatically.
          </p>
          <Button onClick={seedFlashcards} disabled={flashcardSeeding} variant="outline">
            {flashcardSeeding ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Seeding...</> : "Seed Existing Flashcards"}
          </Button>
        </CardContent>
      </Card>

      {/* Generate Flashcards */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            Generate New Flashcards (AI)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Batch Size</label>
              <Input type="number" value={flashcardBatchSize} onChange={e => setFlashcardBatchSize(e.target.value)} min={5} max={50} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Target Category</label>
              <Select value={flashcardCategory} onValueChange={setFlashcardCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories (balanced)</SelectItem>
                  {FLASHCARD_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => generateFlashcardBatch()} disabled={flashcardLoading}>
              {flashcardLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : `Generate ${flashcardBatchSize} Flashcards`}
            </Button>
            <Button onClick={() => generateFlashcardBatch(10)} disabled={flashcardLoading} variant="outline">
              {flashcardLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /></> : "Test Generate Batch of 10"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Log */}
      {log.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Activity Log</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted rounded-lg p-3 max-h-64 overflow-y-auto font-mono text-xs space-y-1">
              {log.map((entry, i) => (
                <div key={i} className={entry.includes("❌") ? "text-destructive" : entry.includes("✅") ? "text-green-600 dark:text-green-400" : ""}>
                  {entry}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
