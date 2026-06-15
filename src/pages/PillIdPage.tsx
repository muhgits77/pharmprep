import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, X, Pill, ChevronDown, Sparkles } from "lucide-react";
import { pillDatabase, pillColors, pillShapes, pillClasses, type PillEntry } from "@/data/pillDatabase";
import PillVisual from "@/components/PillVisual";
import { Input } from "@/components/ui/input";
import AiExplainModal from "@/components/AiExplainModal";

const PillIdPage = () => {
  const [search, setSearch] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [shapeFilter, setShapeFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPill, setSelectedPill] = useState<PillEntry | null>(null);
  const [aiExplainPill, setAiExplainPill] = useState<PillEntry | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return pillDatabase.filter((p) => {
      if (colorFilter && !p.color.toLowerCase().includes(colorFilter.toLowerCase())) return false;
      if (shapeFilter && p.shape !== shapeFilter) return false;
      if (classFilter && p.drugClass !== classFilter) return false;
      if (!q) return true;
      return (
        p.brand.toLowerCase().includes(q) ||
        p.generic.toLowerCase().includes(q) ||
        p.imprint.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q) ||
        p.shape.toLowerCase().includes(q) ||
        p.strength.toLowerCase().includes(q) ||
        p.drugClass.toLowerCase().includes(q) ||
        p.uses.toLowerCase().includes(q)
      );
    });
  }, [search, colorFilter, shapeFilter, classFilter]);

  const activeFilters = [colorFilter, shapeFilter, classFilter].filter(Boolean).length;

  return (
    <div className="pb-10 px-4 max-w-2xl mx-auto">
      {/* Header */}
      <header className="pt-6 pb-4">
        <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-black text-2xl text-foreground flex items-center gap-2">
            <Pill className="w-7 h-7 text-primary" /> Pill Identification
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Search {pillDatabase.length} pills by name, color, shape, or imprint
          </p>
        </motion.div>
      </header>

      {/* Search */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search brand, generic, imprint, color..."
          className="pl-10 rounded-2xl bg-card border-border font-body"
        />
        {search && (
          <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* Filter toggle */}
      <button
        onClick={() => setShowFilters(!showFilters)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-display font-bold mb-3 transition-all border ${
          activeFilters > 0
            ? "bg-primary/10 text-primary border-primary/30"
            : "bg-card text-muted-foreground border-border"
        }`}
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
        Filters {activeFilters > 0 && `(${activeFilters})`}
        <ChevronDown className={`w-3 h-3 transition-transform ${showFilters ? "rotate-180" : ""}`} />
      </button>

      {/* Filter chips */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-4"
          >
            <div className="space-y-2 bg-card rounded-2xl border border-border p-3">
              {/* Color */}
              <div>
                <p className="text-[10px] font-display font-bold text-muted-foreground mb-1.5 uppercase tracking-wide">Color</p>
                <div className="flex flex-wrap gap-1.5">
                  {["", ...pillColors.slice(0, 12)].map((c) => (
                    <button
                      key={c}
                      onClick={() => setColorFilter(c)}
                      className={`px-2 py-1 rounded-xl text-[10px] font-display font-bold border transition-all ${
                        colorFilter === c
                          ? "gradient-primary text-primary-foreground border-primary/30"
                          : "bg-muted text-muted-foreground border-border"
                      }`}
                    >
                      {c || "All"}
                    </button>
                  ))}
                </div>
              </div>
              {/* Shape */}
              <div>
                <p className="text-[10px] font-display font-bold text-muted-foreground mb-1.5 uppercase tracking-wide">Shape</p>
                <div className="flex flex-wrap gap-1.5">
                  {["", ...pillShapes.slice(0, 8)].map((s) => (
                    <button
                      key={s}
                      onClick={() => setShapeFilter(s)}
                      className={`px-2 py-1 rounded-xl text-[10px] font-display font-bold border transition-all ${
                        shapeFilter === s
                          ? "gradient-primary text-primary-foreground border-primary/30"
                          : "bg-muted text-muted-foreground border-border"
                      }`}
                    >
                      {s || "All"}
                    </button>
                  ))}
                </div>
              </div>
              {/* Clear */}
              {activeFilters > 0 && (
                <button
                  onClick={() => { setColorFilter(""); setShapeFilter(""); setClassFilter(""); }}
                  className="text-xs text-destructive font-display font-bold"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results count */}
      <p className="text-xs text-muted-foreground mb-3 font-body">
        Showing {filtered.length} of {pillDatabase.length} pills
      </p>

      {/* Pill grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {filtered.slice(0, 50).map((pill, i) => (
          <motion.button
            key={pill.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.02, 0.5) }}
            onClick={() => setSelectedPill(pill)}
            className="flex items-center gap-3 bg-card rounded-2xl p-3 border border-border shadow-card hover:border-primary/30 transition-all text-left"
          >
            <PillVisual pill={pill} size="lg" />
            <div className="flex-1 min-w-0">
              <p className="font-display font-bold text-sm text-foreground truncate">{pill.brand}</p>
              <p className="text-xs text-muted-foreground truncate">{pill.generic} {pill.strength}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[9px] px-1.5 py-0.5 rounded-lg bg-muted text-muted-foreground font-display font-bold">
                  {pill.color}
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-lg bg-muted text-muted-foreground font-display font-bold">
                  {pill.shape}
                </span>
                {pill.deaSchedule && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-lg bg-destructive/10 text-destructive font-display font-bold">
                    {pill.deaSchedule}
                  </span>
                )}
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {filtered.length > 50 && (
        <p className="text-center text-xs text-muted-foreground mt-4">
          Showing first 50 results. Refine your search to see more.
        </p>
      )}

      {filtered.length === 0 && (
        <div className="text-center py-10">
          <Pill className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
          <p className="font-display font-bold text-foreground">No pills found</p>
          <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
        </div>
      )}

      {/* Detail modal */}
      <AnimatePresence>
        {selectedPill && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-sm"
              onClick={() => setSelectedPill(null)}
            />
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.95 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-3xl border-t border-border shadow-elevated max-h-[80vh] overflow-y-auto"
              style={{ paddingBottom: "env(safe-area-inset-bottom, 16px)" }}
            >
              <div className="p-5 max-w-lg mx-auto">
                {/* Handle */}
                <div className="w-10 h-1 bg-border rounded-full mx-auto mb-4" />

                {/* Pill visual large */}
                <div className="flex justify-center mb-4">
                  <div className="p-4 bg-muted/50 rounded-2xl">
                    <PillVisual pill={selectedPill} size="lg" className="!w-28 !h-16" />
                  </div>
                </div>

                {/* Info */}
                <h2 className="font-display font-black text-xl text-foreground text-center">{selectedPill.brand}</h2>
                <p className="text-center text-muted-foreground text-sm mb-4">{selectedPill.generic} {selectedPill.strength}</p>

                <div className="space-y-2">
                  <InfoRow label="Imprint" value={selectedPill.imprint} />
                  <InfoRow label="Color" value={selectedPill.color} />
                  <InfoRow label="Shape" value={selectedPill.shape} />
                  <InfoRow label="Form" value={selectedPill.form.charAt(0).toUpperCase() + selectedPill.form.slice(1)} />
                  <InfoRow label="Drug Class" value={selectedPill.drugClass} />
                  <InfoRow label="Uses" value={selectedPill.uses} />
                  {selectedPill.deaSchedule && <InfoRow label="DEA Schedule" value={selectedPill.deaSchedule} highlight />}
                </div>

                <button
                  onClick={() => { setAiExplainPill(selectedPill); }}
                  className="w-full mt-4 py-3 rounded-2xl bg-gradient-to-r from-sky to-primary text-primary-foreground font-display font-bold flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> AI Explain This Pill
                </button>
                <button
                  onClick={() => setSelectedPill(null)}
                  className="w-full mt-2 py-3 rounded-2xl gradient-primary text-primary-foreground font-display font-bold"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* AI Explain Modal */}
      <AiExplainModal
        open={!!aiExplainPill}
        onClose={() => setAiExplainPill(null)}
        title={aiExplainPill ? `${aiExplainPill.brand} (${aiExplainPill.generic})` : ""}
        query={aiExplainPill ? `Provide comprehensive, current 2026 pharmacy information about ${aiExplainPill.brand} (${aiExplainPill.generic} ${aiExplainPill.strength}). Include: drug class (${aiExplainPill.drugClass}), mechanism of action, common uses, side effects, drug interactions, contraindications, patient counseling tips, and any DEA scheduling. This pill is ${aiExplainPill.color}, ${aiExplainPill.shape}-shaped with imprint "${aiExplainPill.imprint}".` : ""}
      />
    </div>
  );
};

const InfoRow = ({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) => (
  <div className="flex items-start gap-3 py-2 border-b border-border/50 last:border-0">
    <span className="text-xs font-display font-bold text-muted-foreground w-24 flex-shrink-0">{label}</span>
    <span className={`text-sm font-body ${highlight ? "text-destructive font-bold" : "text-foreground"}`}>{value}</span>
  </div>
);

export default PillIdPage;
