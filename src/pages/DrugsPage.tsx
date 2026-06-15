import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Search, ChevronDown, ChevronUp, Filter, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { topDrugs } from "@/data/studyData";
import HighlightableText from "@/components/HighlightableText";
import AiExplainModal from "@/components/AiExplainModal";

// Derive drug categories from classifications
const drugCategoryMap: Record<string, string> = {
  "Statin": "Cardiovascular",
  "HMG-CoA": "Cardiovascular",
  "ACE Inhibitor": "Cardiovascular",
  "ARB": "Cardiovascular",
  "Calcium Channel": "Cardiovascular",
  "Beta": "Cardiovascular",
  "Alpha": "Cardiovascular",
  "Diuretic": "Cardiovascular",
  "Anticoagulant": "Anticoagulants",
  "Factor Xa": "Anticoagulants",
  "Thrombin": "Anticoagulants",
  "Antiplatelet": "Anticoagulants",
  "Heparin": "Anticoagulants",
  "ARNI": "Cardiovascular",
  "Cardiac": "Cardiovascular",
  "Nitrate": "Cardiovascular",
  "Antiarrhythmic": "Cardiovascular",
  "Antianginal": "Cardiovascular",
  "Penicillin": "Antibiotics",
  "Cephalosporin": "Antibiotics",
  "Macrolide": "Antibiotics",
  "Fluoroquinolone": "Antibiotics",
  "Sulfonamide": "Antibiotics",
  "Tetracycline": "Antibiotics",
  "Nitroimidazole": "Antibiotics",
  "Nitrofuran": "Antibiotics",
  "Lincosamide": "Antibiotics",
  "Antifungal": "Antibiotics",
  "Antiviral": "Antibiotics",
  "Neuraminidase": "Antibiotics",
  "NRTI": "Antibiotics",
  "Insulin": "Endocrine/Diabetes",
  "Biguanide": "Endocrine/Diabetes",
  "Sulfonylurea": "Endocrine/Diabetes",
  "DPP-4": "Endocrine/Diabetes",
  "GLP-1": "Endocrine/Diabetes",
  "SGLT2": "Endocrine/Diabetes",
  "Thiazolidinedione": "Endocrine/Diabetes",
  "Thyroid": "Endocrine/Diabetes",
  "SSRI": "CNS/Psychiatric",
  "SNRI": "CNS/Psychiatric",
  "NDRI": "CNS/Psychiatric",
  "SARI": "CNS/Psychiatric",
  "Tricyclic": "CNS/Psychiatric",
  "Tetracyclic": "CNS/Psychiatric",
  "Antipsychotic": "CNS/Psychiatric",
  "Mood Stabilizer": "CNS/Psychiatric",
  "Anticonvulsant": "CNS/Psychiatric",
  "Stimulant": "CNS/Psychiatric",
  "Anxiolytic": "CNS/Psychiatric",
  "Sedative": "CNS/Psychiatric",
  "Benzodiazepine": "CNS/Psychiatric",
  "Cholinesterase": "CNS/Psychiatric",
  "NMDA": "CNS/Psychiatric",
  "Dopamine": "CNS/Psychiatric",
  "Wakefulness": "CNS/Psychiatric",
  "Opioid": "Pain",
  "NSAID": "Pain",
  "COX-2": "Pain",
  "Analgesic": "Pain",
  "Muscle Relaxant": "Pain",
  "Skeletal": "Pain",
  "Triptan": "Pain",
  "Anti-Gout": "Pain",
  "Xanthine": "Pain",
  "Proton Pump": "GI/Acid",
  "H2 Receptor": "GI/Acid",
  "Prokinetic": "GI/Acid",
  "5-HT3": "GI/Acid",
  "GI Protectant": "GI/Acid",
  "Phenothiazine": "GI/Acid",
  "Beta-2 Agonist": "Respiratory",
  "ICS": "Respiratory",
  "LABA": "Respiratory",
  "LAMA": "Respiratory",
  "Leukotriene": "Respiratory",
  "Anticholinergic": "Respiratory",
  "Antihistamine": "Respiratory",
  "Antitussive": "Respiratory",
  "Corticosteroid": "Endocrine/Diabetes",
  "Nasal Corticosteroid": "Respiratory",
  "Estrogen": "Hormones",
  "Progestin": "Hormones",
  "Contraceptive": "Hormones",
  "SERM": "Hormones",
  "Aromatase": "Hormones",
  "Bisphosphonate": "Hormones",
  "5-Alpha": "Hormones",
  "PDE5": "Hormones",
  "Alpha-1 Blocker": "Hormones",
};

function getDrugCategory(classification: string): string {
  for (const [key, category] of Object.entries(drugCategoryMap)) {
    if (classification.includes(key)) return category;
  }
  return "Other";
}

const categories = ["All", "Cardiovascular", "Antibiotics", "Endocrine/Diabetes", "CNS/Psychiatric", "Pain", "GI/Acid", "Respiratory", "Anticoagulants", "Hormones"];

const DrugsPage = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [aiExplainDrug, setAiExplainDrug] = useState<typeof topDrugs[0] | null>(null);

  const filtered = useMemo(() => {
    let result = topDrugs;
    if (activeCategory !== "All") {
      result = result.filter((d) => getDrugCategory(d.classification) === activeCategory);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (d) =>
          d.brand.toLowerCase().includes(q) ||
          d.generic.toLowerCase().includes(q) ||
          d.classification.toLowerCase().includes(q) ||
          (d.deaSchedule && d.deaSchedule.toLowerCase().includes(q))
      );
    }
    return result;
  }, [search, activeCategory]);

  return (
    <div className="pb-8">
      <header className="px-5 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => navigate("/")} className="p-2 rounded-xl bg-muted text-muted-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display font-black text-xl text-foreground flex-1">Top 200 Drugs</h1>
        <span className="text-xs font-display font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">
          {filtered.length} drugs
        </span>
      </header>

      {/* Search */}
      <div className="px-5 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search brand, generic, or class..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-2xl text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      {/* Category filter chips */}
      <div className="px-5 mb-4 flex gap-2 overflow-x-auto no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-display font-bold whitespace-nowrap transition-colors ${
              activeCategory === cat
                ? "gradient-primary text-primary-foreground shadow-card"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="px-5 space-y-2">
        {filtered.map((drug, i) => (
          <motion.div
            key={drug.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.02, 0.5) }}
            className="bg-card border border-border rounded-2xl overflow-hidden shadow-card"
          >
            <button
              onClick={() => setExpandedId(expandedId === drug.id ? null : drug.id)}
              className="w-full flex items-center justify-between p-4 text-left"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-display font-bold text-foreground truncate">{drug.brand}</p>
                  {drug.deaSchedule && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-destructive/15 text-destructive flex-shrink-0">
                      {drug.deaSchedule}
                    </span>
                  )}
                </div>
                <p className="text-sm text-primary font-body truncate">{drug.generic}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{getDrugCategory(drug.classification)}</p>
              </div>
              {expandedId === drug.id ? (
                <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              )}
            </button>
            <AnimatePresence>
              {expandedId === drug.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-border"
                >
                  <div className="p-4 space-y-3">
                    <div>
                      <span className="text-xs font-bold text-muted-foreground">Classification</span>
                      <p className="text-sm text-foreground font-body">{drug.classification}</p>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-muted-foreground">Common Use</span>
                      <HighlightableText
                        text={drug.commonUse}
                        contentType="drug"
                        contentId={`drug-${drug.id}-use`}
                        className="text-sm text-foreground font-body"
                      />
                    </div>
                    {drug.sideEffects && drug.sideEffects.length > 0 && (
                      <div>
                        <span className="text-xs font-bold text-muted-foreground">Side Effects</span>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {drug.sideEffects.map((se, idx) => (
                            <span key={idx} className="text-xs px-2 py-0.5 rounded-full bg-sunshine/15 text-foreground font-medium">
                              {se}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {drug.interactions && drug.interactions.length > 0 && (
                      <div>
                        <span className="text-xs font-bold text-muted-foreground">Key Interactions</span>
                        <div className="flex flex-wrap gap-2 mt-1.5">
                          {drug.interactions.map((int, idx) => (
                            <span key={idx} className="text-sm leading-relaxed px-2.5 py-1 rounded-full bg-destructive/10 dark:bg-destructive/20 text-[#c53030] dark:text-[#feb2b2] font-semibold">
                              ⚠️ {int}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <button
                      onClick={() => setAiExplainDrug(drug)}
                      className="w-full mt-2 py-2.5 rounded-xl bg-gradient-to-r from-sky to-primary text-primary-foreground font-display font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> AI Explain This Drug
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-muted-foreground py-10">No drugs found matching "{search}"</p>
        )}
      </div>
      <AiExplainModal
        open={!!aiExplainDrug}
        onClose={() => setAiExplainDrug(null)}
        title={aiExplainDrug ? `${aiExplainDrug.brand} (${aiExplainDrug.generic})` : ""}
        query={aiExplainDrug ? `Provide comprehensive, current 2026 pharmacy information about ${aiExplainDrug.brand} (${aiExplainDrug.generic}), classified as ${aiExplainDrug.classification}. Include: mechanism of action, common uses, side effects, drug interactions, contraindications, patient counseling tips, black box warnings if any, and DEA scheduling.` : ""}
      />
    </div>
  );
};

export default DrugsPage;
