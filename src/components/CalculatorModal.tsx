import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import {
  Calculator, Beaker, ArrowRightLeft, Droplets, FlaskConical, Activity, Percent,
  RotateCcw, Sparkles, Bot, History, Trash2, X, Minus, Maximize2, GripHorizontal,
  CalendarDays, Pill, Syringe,
} from "lucide-react";
import InjectableCalcFields from "@/components/InjectableCalcFields";
import { computeInjectable } from "@/utils/injectableCalc";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { format, differenceInCalendarDays, differenceInBusinessDays } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CalcType = "dosage" | "conversion" | "ivdrip" | "bmi" | "creatinine" | "dilution" | "alligation" | "dayssupply" | "injectable" | "datediff";

interface CalcConfig {
  key: CalcType;
  label: string;
  icon: typeof Calculator;
  color: string;
  fields: { key: string; label: string; placeholder: string; unit?: string }[];
}

interface HistoryEntry {
  id: string;
  calc_type: string;
  inputs: Record<string, string>;
  result: string;
  steps: string[];
  created_at: string;
}

const calcConfigs: CalcConfig[] = [
  {
    key: "dosage", label: "Dosage", icon: Beaker, color: "bg-primary/10 text-primary",
    fields: [
      { key: "dose", label: "Desired Dose", placeholder: "5", unit: "mg/kg" },
      { key: "weight", label: "Patient Weight", placeholder: "70", unit: "kg" },
      { key: "concentration", label: "Concentration", placeholder: "250", unit: "mg/mL" },
    ],
  },
  {
    key: "conversion", label: "Unit Convert", icon: ArrowRightLeft, color: "bg-sky/10 text-sky",
    fields: [{ key: "value", label: "Value", placeholder: "500" }],
  },
  {
    key: "ivdrip", label: "IV Drip Rate", icon: Droplets, color: "bg-lavender/10 text-lavender",
    fields: [
      { key: "volume", label: "Total Volume", placeholder: "1000", unit: "mL" },
      { key: "time", label: "Infusion Time", placeholder: "8", unit: "hours" },
      { key: "dropFactor", label: "Drop Factor", placeholder: "15", unit: "gtt/mL" },
    ],
  },
  {
    key: "bmi", label: "BMI", icon: Activity, color: "bg-coral/10 text-coral",
    fields: [
      { key: "weight", label: "Weight", placeholder: "70", unit: "kg" },
      { key: "height", label: "Height", placeholder: "170", unit: "cm" },
    ],
  },
  {
    key: "creatinine", label: "CrCl", icon: FlaskConical, color: "bg-mint/10 text-mint",
    fields: [
      { key: "age", label: "Age", placeholder: "65", unit: "years" },
      { key: "weight", label: "Weight", placeholder: "70", unit: "kg" },
      { key: "scr", label: "Serum Creatinine", placeholder: "1.2", unit: "mg/dL" },
      { key: "sex", label: "Sex (M=1, F=0)", placeholder: "1" },
    ],
  },
  {
    key: "dilution", label: "Dilution", icon: Percent, color: "bg-sunshine/10 text-sunshine",
    fields: [
      { key: "c1", label: "Initial Conc. (C₁)", placeholder: "10", unit: "%" },
      { key: "v1", label: "Initial Vol. (V₁)", placeholder: "100", unit: "mL" },
      { key: "c2", label: "Final Conc. (C₂)", placeholder: "2", unit: "%" },
    ],
  },
  {
    key: "alligation", label: "Alligation", icon: FlaskConical, color: "bg-accent/10 text-accent",
    fields: [
      { key: "higher", label: "Higher Strength", placeholder: "70", unit: "%" },
      { key: "lower", label: "Lower Strength", placeholder: "10", unit: "%" },
      { key: "desired", label: "Desired Strength", placeholder: "30", unit: "%" },
    ],
  },
  {
    key: "dayssupply", label: "Days' Supply", icon: Pill, color: "bg-mint/10 text-mint",
    fields: [
      { key: "quantity", label: "Quantity Dispensed", placeholder: "60", unit: "units" },
      { key: "dosePerDay", label: "Doses Per Day", placeholder: "2", unit: "/day" },
    ],
  },
  {
    key: "injectable", label: "Inject DS", icon: Syringe, color: "bg-coral/10 text-coral",
    fields: [],
  },
  {
    key: "datediff", label: "Date Diff", icon: CalendarDays, color: "bg-lavender/10 text-lavender",
    fields: [],
  },
];

const conversionUnits = [
  { from: "mg", to: "g", factor: 0.001, label: "mg → g" },
  { from: "g", to: "mg", factor: 1000, label: "g → mg" },
  { from: "kg", to: "lbs", factor: 2.20462, label: "kg → lbs" },
  { from: "lbs", to: "kg", factor: 0.453592, label: "lbs → kg" },
  { from: "mL", to: "tsp", factor: 0.202884, label: "mL → tsp" },
  { from: "tsp", to: "mL", factor: 4.92892, label: "tsp → mL" },
  { from: "oz", to: "mL", factor: 29.5735, label: "oz → mL" },
  { from: "mL", to: "oz", factor: 0.033814, label: "mL → oz" },
  { from: "°F", to: "°C", factor: 0, label: "°F → °C" },
  { from: "°C", to: "°F", factor: 0, label: "°C → °F" },
];

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/pharmacy-ai-chat`;

interface CalculatorModalProps {
  open: boolean;
  onClose: () => void;
}

const CalculatorModal = ({ open, onClose }: CalculatorModalProps) => {
  const { user } = useAuth();
  const [activeCalc, setActiveCalc] = useState<CalcType>("dosage");
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ answer: string; steps: string[] } | null>(null);
  const [conversionType, setConversionType] = useState(0);
  const [computing, setComputing] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [businessDaysOnly, setBusinessDaysOnly] = useState(false);
  const [dosePreset, setDosePreset] = useState<string | null>(null);
  const [glp1Preset, setGlp1Preset] = useState<string | null>(null);
  const [guestUsageCount, setGuestUsageCount] = useState(0);
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);

  const dragControls = useDragControls();
  const constraintsRef = useRef<HTMLDivElement>(null);

  const config = calcConfigs.find((c) => c.key === activeCalc)!;

  // Load guest usage count on mount
  useEffect(() => {
    if (user) return; // Don't track logged-in users
    const stored = localStorage.getItem("calc_guest_usage_count");
    const count = stored ? parseInt(stored, 10) : 0;
    setGuestUsageCount(count);
  }, [user]);

  // Load history for logged-in users
  useEffect(() => {
    if (!user || !open) return;
    supabase
      .from("calc_history")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (data) setHistory(data as HistoryEntry[]);
      });
  }, [user, open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Reset minimized when closed
  useEffect(() => {
    if (!open) setMinimized(false);
  }, [open]);

  const setInput = (key: string, value: string) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
    setResult(null);
    setExplanation("");
  };

  const resetCalc = () => {
    setInputs({});
    setResult(null);
    setExplanation("");
    setStartDate(undefined);
    setEndDate(undefined);
    setBusinessDaysOnly(false);
    setDosePreset(null);
    setGlp1Preset(null);
  };

  const saveToHistory = async (calcType: string, inputsObj: Record<string, string>, answer: string, steps: string[]) => {
    // Track guest usage
    if (!user) {
      const newCount = guestUsageCount + 1;
      setGuestUsageCount(newCount);
      localStorage.setItem("calc_guest_usage_count", String(newCount));
      if (newCount === 10) {
        setShowSignupPrompt(true);
      }
      return; // Don't save guest data to database
    }
    // Save to database for logged-in users only
    const { data } = await supabase.from("calc_history").insert({
      user_id: user.id, calc_type: calcType, inputs: inputsObj, result: answer, steps,
    }).select().single();
    if (data) setHistory((prev) => [data as HistoryEntry, ...prev]);
  };

  const clearHistory = async () => {
    if (!user) {
      toast({ title: "History cleared 🗑️" });
      return; // Guests don't have saved history
    }
    await supabase.from("calc_history").delete().eq("user_id", user.id);
    setHistory([]);
    toast({ title: "History cleared 🗑️" });
  };

  const loadFromHistory = (entry: HistoryEntry) => {
    const calcType = entry.calc_type as CalcType;
    setActiveCalc(calcType);
    setInputs(entry.inputs);
    setResult({ answer: entry.result, steps: entry.steps });
    setShowHistory(false);
    setExplanation("");
  };

  const explainCalc = async () => {
    if (!result) return;
    // Show signup prompt for guests instead of requiring login
    if (!user) {
      setShowSignupPrompt(true);
      return;
    }
    setExplaining(true);
    setExplanation("");
    const prompt = `Explain this pharmacy calculation in a clear, educational way for a PTCE exam student:\n\nCalculation type: ${config.label}\nInputs: ${config.fields.map((f) => `${f.label}: ${inputs[f.key] || "N/A"} ${f.unit || ""}`).join(", ")}\nResult: ${result.answer}\nSteps: ${result.steps.join(" → ")}\n\nGive a concise explanation (3-5 sentences) covering:\n1. What formula was used and why\n2. Clinical relevance (when a pharmacy tech would use this)\n3. Common mistakes to avoid on the PTCE exam`;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setExplaining(false);
        return;
      }
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ messages: [{ role: "user", content: prompt }] }),
      });
      if (!resp.ok || !resp.body) throw new Error("AI unavailable");
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let full = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let idx: number;
        while ((idx = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") break;
          try {
            const parsed = JSON.parse(json);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) { full += content; setExplanation(full); }
          } catch { buffer = line + "\n" + buffer; break; }
        }
      }
    } catch {
      setExplanation("Unable to generate explanation right now. The AI service may be temporarily unavailable.");
    } finally {
      setExplaining(false);
    }
  };

  const compute = useCallback(() => {
    setComputing(true);
    setExplanation("");
    setTimeout(() => {
      try {
        const v = (key: string) => {
          const n = parseFloat(inputs[key] || "");
          if (isNaN(n)) throw new Error(`Please enter a valid number for ${key}`);
          if (n < 0) throw new Error(`${key} cannot be negative`);
          return n;
        };
        let answer = "";
        let steps: string[] = [];
        switch (activeCalc) {
          case "dosage": {
            const dose = v("dose"); const weight = v("weight"); const conc = v("concentration");
            if (conc === 0) throw new Error("Concentration cannot be zero");
            const totalDose = dose * weight; const volume = totalDose / conc;
            steps = [`Total dose = ${dose} mg/kg × ${weight} kg = ${totalDose} mg`, `Volume = ${totalDose} mg ÷ ${conc} mg/mL = ${volume.toFixed(2)} mL`];
            answer = `${volume.toFixed(2)} mL (${totalDose} mg total)`; break;
          }
          case "conversion": {
            const val = v("value"); const conv = conversionUnits[conversionType]; let converted: number;
            if (conv.from === "°F") { converted = (val - 32) * 5 / 9; steps = [`(${val} - 32) × 5/9 = ${converted.toFixed(2)} °C`]; }
            else if (conv.from === "°C") { converted = val * 9 / 5 + 32; steps = [`${val} × 9/5 + 32 = ${converted.toFixed(2)} °F`]; }
            else { converted = val * conv.factor; steps = [`${val} ${conv.from} × ${conv.factor} = ${converted.toFixed(4)} ${conv.to}`]; }
            answer = `${converted.toFixed(4)} ${conv.to}`; break;
          }
          case "ivdrip": {
            const vol = v("volume"); const time = v("time"); if (time === 0) throw new Error("Infusion time cannot be zero");
            const df = v("dropFactor"); const mlhr = vol / time; const gttsmin = (vol * df) / (time * 60);
            steps = [`Flow rate = ${vol} mL ÷ ${time} hr = ${mlhr.toFixed(1)} mL/hr`, `Drip rate = (${vol} × ${df}) ÷ (${time} × 60) = ${gttsmin.toFixed(1)} gtt/min`];
            answer = `${mlhr.toFixed(1)} mL/hr  •  ${gttsmin.toFixed(1)} gtt/min`; break;
          }
          case "bmi": {
            const w = v("weight"); const h = v("height") / 100; if (h === 0) throw new Error("Height cannot be zero");
            const bmi = w / (h * h); const category = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese";
            steps = [`BMI = ${w} kg ÷ (${h.toFixed(2)} m)² = ${bmi.toFixed(1)}`, `Category: ${category}`];
            answer = `${bmi.toFixed(1)} (${category})`; break;
          }
          case "creatinine": {
            const age = v("age"); const w = v("weight"); const scr = v("scr"); if (scr === 0) throw new Error("Serum creatinine cannot be zero");
            const sex = parseFloat(inputs["sex"] || "1"); const factor = sex === 0 ? 0.85 : 1;
            const crcl = ((140 - age) * w * factor) / (72 * scr);
            steps = [`Cockcroft-Gault: CrCl = ((140 - ${age}) × ${w}${sex === 0 ? " × 0.85" : ""}) ÷ (72 × ${scr})`, `CrCl = ${crcl.toFixed(1)} mL/min`];
            answer = `${crcl.toFixed(1)} mL/min`; break;
          }
          case "dilution": {
            const c1 = v("c1"); const v1 = v("v1"); const c2 = v("c2"); if (c2 === 0) throw new Error("Final concentration cannot be zero");
            const v2 = (c1 * v1) / c2;
            steps = [`C₁V₁ = C₂V₂`, `${c1}% × ${v1} mL = ${c2}% × V₂`, `V₂ = ${v2.toFixed(1)} mL`, `Add ${(v2 - v1).toFixed(1)} mL diluent to ${v1} mL stock`];
            answer = `Final volume: ${v2.toFixed(1)} mL`; break;
          }
          case "alligation": {
            const hi = v("higher"); const lo = v("lower"); const des = v("desired");
            if (des <= lo || des >= hi) throw new Error("Desired strength must be between lower and higher");
            const partsHigh = des - lo; const partsLow = hi - des; const totalParts = partsHigh + partsLow;
            steps = [`Higher (${hi}%) parts = ${des} - ${lo} = ${partsHigh}`, `Lower (${lo}%) parts = ${hi} - ${des} = ${partsLow}`, `Ratio: ${partsHigh} parts higher : ${partsLow} parts lower`, `Mix ${((partsHigh / totalParts) * 100).toFixed(1)}% of higher with ${((partsLow / totalParts) * 100).toFixed(1)}% of lower`];
            answer = `${partsHigh} : ${partsLow} (higher : lower)`; break;
          }
          case "dayssupply": {
            const qty = v("quantity"); const dpd = v("dosePerDay");
            if (dpd === 0) throw new Error("Doses per day cannot be zero");
            const ds = qty / dpd;
            const rounded = Math.floor(ds);
            steps = [
              `Quantity dispensed: ${qty} units`,
              `Doses per day: ${dpd}`,
              `Days' supply = ${qty} ÷ ${dpd} = ${ds.toFixed(2)}`,
              `Rounded down: ${rounded} days`,
            ];
            answer = `${rounded} days`; break;
          }
          case "injectable": {
            const res = computeInjectable(inputs);
            answer = res.answer;
            steps = res.steps;
            break;
          }
          case "datediff": {
            if (!startDate || !endDate) throw new Error("Please select both start and end dates");
            const days = businessDaysOnly
              ? differenceInBusinessDays(endDate, startDate)
              : differenceInCalendarDays(endDate, startDate) + 1; // inclusive
            steps = [
              `Start: ${format(startDate, "MMM d, yyyy")}`,
              `End: ${format(endDate, "MMM d, yyyy")}`,
              businessDaysOnly
                ? `Business days between: ${days}`
                : `Calendar days (inclusive): ${days}`,
            ];
            answer = `${days} day${days !== 1 ? "s" : ""}`; break;
          }
        }
        setResult({ answer, steps });
        saveToHistory(activeCalc, { ...inputs, ...(activeCalc === "datediff" ? { startDate: startDate?.toISOString() || "", endDate: endDate?.toISOString() || "", businessDaysOnly: String(businessDaysOnly) } : {}) }, answer, steps);
      } catch (e: any) {
        toast({ title: "Invalid Input", description: e.message || "Check your values", variant: "destructive" });
      } finally {
        setComputing(false);
      }
    }, 400);
  }, [activeCalc, inputs, conversionType, user, startDate, endDate, businessDaysOnly]);

  const calcTypeLabels: Record<string, string> = {
    dosage: "💉 Dosage", conversion: "🔄 Convert", ivdrip: "💧 IV Drip",
    bmi: "📏 BMI", creatinine: "🧪 CrCl", dilution: "🧫 Dilution", alligation: "⚗️ Alligation",
    dayssupply: "💊 Days' Supply", injectable: "💉 Inject DS", datediff: "📅 Date Diff",
  };

  if (!open) return null;

  // Minimized pill
  if (minimized) {
    return (
      <motion.button
        drag
        dragMomentum={false}
        dragElastic={0}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="fixed z-50 gradient-primary text-primary-foreground rounded-2xl shadow-elevated px-4 py-2.5 flex items-center gap-2 cursor-grab active:cursor-grabbing"
        style={{
          bottom: "calc(5rem + env(safe-area-inset-bottom, 0px))",
          right: "1rem",
        }}
        onClick={() => setMinimized(false)}
      >
        <Calculator className="w-4 h-4" />
        <span className="font-display font-bold text-xs">Calculator</span>
        {result && <span className="text-[10px] opacity-80 max-w-[100px] truncate">= {result.answer}</span>}
      </motion.button>
    );
  }

  return (
    <>
      {/* Guest signup prompt overlay */}
      <AnimatePresence>
        {showSignupPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 flex items-end"
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="w-full bg-background border-t border-border rounded-t-3xl p-5 space-y-3"
            >
              <h3 className="font-display font-black text-lg text-foreground">Save Your Calcs & Progress 💾</h3>
              <p className="text-sm text-muted-foreground font-body">
                Sign up free in 5 seconds to save calculation history, unlock AI explanations, and track your progress.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowSignupPrompt(false)}
                  className="flex-1 px-4 py-2.5 bg-muted text-foreground rounded-xl font-display font-bold text-sm"
                >
                  Not Now
                </button>
                <button
                  onClick={() => {
                    setShowSignupPrompt(false);
                    // Navigate to auth page or trigger auth modal
                    window.location.href = "/auth";
                  }}
                  className="flex-1 px-4 py-2.5 gradient-primary text-primary-foreground rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Sign Up Free
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div ref={constraintsRef} className="fixed inset-0 z-40 pointer-events-none" />

      {/* Floating panel */}
      <motion.div
        drag
        dragControls={dragControls}
        dragMomentum={false}
        dragElastic={0}
        dragConstraints={constraintsRef}
        dragListener={false}
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="fixed z-50 w-[92vw] sm:w-[380px] max-h-[75vh] bg-background border border-border rounded-2xl shadow-elevated overflow-hidden flex flex-col"
        style={{
          bottom: "calc(5rem + env(safe-area-inset-bottom, 0px))",
          right: "1rem",
        }}
      >
        {/* Drag handle / title bar */}
        <div
          onPointerDown={(e) => dragControls.start(e)}
          className="flex items-center gap-2 px-4 py-2.5 bg-muted/50 border-b border-border cursor-grab active:cursor-grabbing select-none touch-none"
        >
          <GripHorizontal className="w-4 h-4 text-muted-foreground" />
          <span className="font-display font-bold text-sm text-foreground flex-1">⚗️ Calculator</span>

          <button
            onClick={() => setShowHistory(!showHistory)}
            className={`p-1.5 rounded-lg transition-colors ${showHistory ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
          >
            <History className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setMinimized(true)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors">
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* History panel */}
          <AnimatePresence>
            {showHistory && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <div className="bg-card rounded-xl shadow-card border border-border p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-display font-bold text-foreground flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-primary" /> History
                    </p>
                    {user && history.length > 0 && (
                      <button onClick={clearHistory} className="text-[10px] font-display font-bold text-destructive flex items-center gap-1">
                        <Trash2 className="w-3 h-3" /> Clear
                      </button>
                    )}
                  </div>
                  {!user ? (
                    <p className="text-[11px] text-muted-foreground italic">
                      Sign in to save calculation history and access it anytime.{" "}
                      <button onClick={() => { setShowSignupPrompt(true); setShowHistory(false); }} className="text-primary font-bold hover:underline">
                        Sign up free
                      </button>
                    </p>
                  ) : history.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground italic">No calculations yet.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {history.map((entry) => (
                        <button key={entry.id} onClick={() => loadFromHistory(entry)}
                          className="w-full text-left flex items-center gap-2 p-2 rounded-lg bg-muted hover:bg-primary/5 transition-colors">
                          <span className="text-xs">{calcTypeLabels[entry.calc_type] || entry.calc_type}</span>
                          <span className="flex-1 text-[11px] font-body text-foreground truncate">{entry.result}</span>
                          <span className="text-[9px] text-muted-foreground whitespace-nowrap">{format(new Date(entry.created_at), "MMM d")}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Calc type selector - compact */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {calcConfigs.map((c) => (
              <button key={c.key} onClick={() => { setActiveCalc(c.key); resetCalc(); }}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-display font-bold whitespace-nowrap transition-colors ${
                  activeCalc === c.key ? "gradient-primary text-primary-foreground shadow-card" : "bg-muted text-muted-foreground"
                }`}>
                <c.icon className="w-3 h-3" /> {c.label}
              </button>
            ))}
          </div>

          {/* Input card */}
          <motion.div key={activeCalc} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-xl p-3.5 shadow-card border border-border">
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${config.color}`}>
                <config.icon className="w-4 h-4" />
              </div>
              <h3 className="font-display font-bold text-sm text-foreground">{config.label}</h3>
              <button onClick={resetCalc} className="ml-auto p-1 rounded-lg bg-muted text-muted-foreground">
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>

            {activeCalc === "conversion" && (
              <div className="flex flex-wrap gap-1 mb-3">
                {conversionUnits.map((u, i) => (
                  <button key={i} onClick={() => { setConversionType(i); setResult(null); }}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-display font-bold ${
                      conversionType === i ? "bg-sky text-sky-foreground" : "bg-muted text-muted-foreground"
                    }`}>{u.label}</button>
                ))}
              </div>
            )}

            {/* Days' Supply presets */}
            {activeCalc === "dayssupply" && (
              <div className="mb-3">
                <p className="text-[10px] font-display font-bold text-muted-foreground mb-1.5">Quick Presets</p>
                <div className="flex flex-wrap gap-1">
                  {[
                    { label: "QD (1/day)", value: "1" },
                    { label: "BID (2/day)", value: "2" },
                    { label: "TID (3/day)", value: "3" },
                    { label: "QID (4/day)", value: "4" },
                    { label: "Q48h (0.5/day)", value: "0.5" },
                    { label: "Weekly (1/7)", value: `${(1/7).toFixed(4)}` },
                  ].map((p) => (
                    <button key={p.label} onClick={() => { setDosePreset(p.label); setInput("dosePerDay", p.value); }}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-display font-bold transition-colors ${
                        dosePreset === p.label ? "bg-mint text-mint-foreground" : "bg-muted text-muted-foreground"
                      }`}>{p.label}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Injectable fields */}
            {activeCalc === "injectable" && (
              <div className="mb-3">
                <InjectableCalcFields inputs={inputs} setInput={setInput} glp1Preset={glp1Preset} setGlp1Preset={setGlp1Preset} />
              </div>
            )}

            {/* Date Diff date pickers */}
            {activeCalc === "datediff" && (
              <div className="space-y-2 mb-3">
                <div>
                  <label className="text-[11px] font-display font-bold text-muted-foreground mb-0.5 block">Start Date</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={cn("w-full justify-start text-left font-normal text-sm", !startDate && "text-muted-foreground")}>
                        <CalendarDays className="mr-2 h-4 w-4" />
                        {startDate ? format(startDate, "MMM d, yyyy") : "Pick start date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 z-[60]" align="start">
                      <Calendar mode="single" selected={startDate} onSelect={(d) => { setStartDate(d); setResult(null); }} className="p-3 pointer-events-auto" />
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <label className="text-[11px] font-display font-bold text-muted-foreground mb-0.5 block">End Date</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={cn("w-full justify-start text-left font-normal text-sm", !endDate && "text-muted-foreground")}>
                        <CalendarDays className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "MMM d, yyyy") : "Pick end date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 z-[60]" align="start">
                      <Calendar mode="single" selected={endDate} onSelect={(d) => { setEndDate(d); setResult(null); }} className="p-3 pointer-events-auto" />
                    </PopoverContent>
                  </Popover>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={businessDaysOnly} onChange={(e) => { setBusinessDaysOnly(e.target.checked); setResult(null); }}
                    className="rounded border-border text-primary focus:ring-primary" />
                  <span className="text-[11px] font-display font-bold text-muted-foreground">Business days only (exclude weekends)</span>
                </label>
              </div>
            )}

            {/* Standard number fields (skip for datediff) */}
            {activeCalc !== "datediff" && activeCalc !== "injectable" && (
              <div className="space-y-2">
                {config.fields.map((f) => (
                  <div key={f.key}>
                    <label className="text-[11px] font-display font-bold text-muted-foreground mb-0.5 block">{f.label}</label>
                    <div className="flex items-center gap-1.5">
                      <input type="number" inputMode="decimal" value={inputs[f.key] || ""} onChange={(e) => setInput(f.key, e.target.value)}
                        placeholder={f.placeholder}
                        className="flex-1 bg-muted rounded-lg px-2.5 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary font-body" />
                      {f.unit && <span className="text-[10px] font-display font-bold text-muted-foreground w-12 text-right">{f.unit}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <motion.button whileTap={{ scale: 0.95 }} onClick={compute} disabled={computing}
              className="w-full mt-3 py-2.5 gradient-primary text-primary-foreground rounded-xl font-display font-bold text-sm shadow-card flex items-center justify-center gap-2">
              {computing ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}>
                  <Sparkles className="w-4 h-4" />
                </motion.div>
              ) : (<><Calculator className="w-4 h-4" /> Calculate</>)}
            </motion.button>
          </motion.div>

          {/* Result */}
          <AnimatePresence>
            {result && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                className="bg-card rounded-xl p-3.5 shadow-elevated border border-primary/30">
                <p className="text-[11px] font-display font-bold text-primary mb-1">Result</p>
                <p className="font-display font-black text-lg text-foreground mb-3">{result.answer}</p>
                <div className="space-y-1.5 mb-3">
                  <p className="text-[11px] font-display font-bold text-muted-foreground">Step-by-Step</p>
                  {result.steps.map((step, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <span className="w-4 h-4 flex-shrink-0 rounded-full gradient-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">{i + 1}</span>
                      <p className="text-xs text-foreground font-body">{step}</p>
                    </div>
                  ))}
                </div>
                <motion.button whileTap={{ scale: 0.95 }} onClick={explainCalc} disabled={explaining}
                  className="w-full py-2 bg-accent/10 text-accent rounded-lg font-display font-bold text-xs flex items-center justify-center gap-1.5 border border-accent/20">
                  {explaining ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}><Bot className="w-3.5 h-3.5" /></motion.div>
                  ) : (<><Bot className="w-3.5 h-3.5" /> AI Explain</>)}
                </motion.button>
                <AnimatePresence>
                  {explanation && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                      className="mt-2 p-2.5 bg-accent/5 border border-accent/20 rounded-lg">
                      <p className="text-[10px] font-display font-bold text-accent mb-1 flex items-center gap-1"><Bot className="w-3 h-3" /> AI Explanation</p>
                      <p className="text-xs text-foreground font-body whitespace-pre-wrap leading-relaxed">{explanation}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick reference */}
          <div className="bg-card rounded-xl p-3 shadow-card border border-border">
            <p className="text-[10px] font-display font-bold text-muted-foreground mb-1.5">📐 Quick Reference</p>
            <div className="grid grid-cols-2 gap-1 text-[11px] text-foreground font-body">
              <span>1 tsp = 5 mL</span><span>1 tbsp = 15 mL</span>
              <span>1 oz = 30 mL</span><span>1 cup = 240 mL</span>
              <span>1 kg = 2.2 lbs</span><span>1 gr = 65 mg</span>
              <span>1 L = 1000 mL</span><span>1 g = 1000 mg</span>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default CalculatorModal;
