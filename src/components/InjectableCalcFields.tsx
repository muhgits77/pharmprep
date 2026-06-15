import { injectableMedTypes, glp1Presets, insulinPresets } from "@/utils/injectableCalc";

interface InjectableCalcFieldsProps {
  inputs: Record<string, string>;
  setInput: (key: string, value: string) => void;
  glp1Preset: string | null;
  setGlp1Preset: (v: string | null) => void;
}

const InjectableCalcFields = ({ inputs, setInput, glp1Preset, setGlp1Preset }: InjectableCalcFieldsProps) => {
  const medType = inputs.injectMedType || "";

  const applyGlp1Preset = (preset: typeof glp1Presets[0]) => {
    setGlp1Preset(preset.label);
    setInput("injectNumPens", preset.numPens);
    setInput("injectMgPerPen", preset.mgPerPen);
    setInput("injectDosePerWeek", preset.dosePerWeek);
  };

  const applyInsulinPreset = (preset: typeof insulinPresets[0]) => {
    setInput("injectQty", preset.quantity);
    setInput("injectConc", preset.concentration);
  };

  const fieldClass = "flex-1 bg-muted rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary font-body";

  return (
    <div className="space-y-3">
      {/* Medication type selector */}
      <div>
        <label className="text-xs font-display font-bold text-muted-foreground mb-1 block">Medication Type</label>
        <select
          value={medType}
          onChange={(e) => setInput("injectMedType", e.target.value)}
          className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary font-body border-none"
        >
          <option value="">Select type...</option>
          {injectableMedTypes.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>

      {/* Insulin Vial fields */}
      {medType === "insulin_vial" && (
        <>
          <div>
            <p className="text-[11px] font-display font-bold text-muted-foreground mb-1.5">Quick Presets</p>
            <div className="flex flex-wrap gap-1.5">
              {insulinPresets.map((p) => (
                <button key={p.label} onClick={() => applyInsulinPreset(p)}
                  className="px-2.5 py-1 rounded-full text-[11px] font-display font-bold bg-muted text-muted-foreground hover:bg-primary/10 transition-colors">
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-display font-bold text-muted-foreground mb-1 block">Vial Quantity (mL)</label>
            <div className="flex items-center gap-2">
              <input type="number" inputMode="decimal" value={inputs.injectQty || ""} onChange={(e) => setInput("injectQty", e.target.value)}
                placeholder="10" className={fieldClass} />
              <span className="text-xs font-display font-bold text-muted-foreground w-14 text-right">mL</span>
            </div>
          </div>
          <div>
            <label className="text-xs font-display font-bold text-muted-foreground mb-1 block">Concentration</label>
            <div className="flex items-center gap-2">
              <input type="number" inputMode="decimal" value={inputs.injectConc || ""} onChange={(e) => setInput("injectConc", e.target.value)}
                placeholder="100" className={fieldClass} />
              <span className="text-xs font-display font-bold text-muted-foreground w-14 text-right">u/mL</span>
            </div>
          </div>
          <div>
            <label className="text-xs font-display font-bold text-muted-foreground mb-1 block">Daily Dose</label>
            <div className="flex items-center gap-2">
              <input type="number" inputMode="decimal" value={inputs.injectDosePerDay || ""} onChange={(e) => setInput("injectDosePerDay", e.target.value)}
                placeholder="35" className={fieldClass} />
              <span className="text-xs font-display font-bold text-muted-foreground w-14 text-right">u/day</span>
            </div>
          </div>
        </>
      )}

      {/* Insulin Pen fields */}
      {medType === "insulin_pen" && (
        <>
          <div>
            <label className="text-xs font-display font-bold text-muted-foreground mb-1 block">Number of Pens</label>
            <input type="number" inputMode="decimal" value={inputs.injectNumPens || ""} onChange={(e) => setInput("injectNumPens", e.target.value)}
              placeholder="5" className={fieldClass} />
          </div>
          <div>
            <label className="text-xs font-display font-bold text-muted-foreground mb-1 block">Units per Pen</label>
            <div className="flex items-center gap-2">
              <input type="number" inputMode="decimal" value={inputs.injectUnitsPerPen || ""} onChange={(e) => setInput("injectUnitsPerPen", e.target.value)}
                placeholder="300" className={fieldClass} />
              <span className="text-xs font-display font-bold text-muted-foreground w-14 text-right">units</span>
            </div>
          </div>
          <div>
            <label className="text-xs font-display font-bold text-muted-foreground mb-1 block">Daily Dose</label>
            <div className="flex items-center gap-2">
              <input type="number" inputMode="decimal" value={inputs.injectDosePerDay || ""} onChange={(e) => setInput("injectDosePerDay", e.target.value)}
                placeholder="20" className={fieldClass} />
              <span className="text-xs font-display font-bold text-muted-foreground w-14 text-right">u/day</span>
            </div>
          </div>
        </>
      )}

      {/* GLP-1 fields */}
      {medType === "glp1" && (
        <>
          <div>
            <p className="text-[11px] font-display font-bold text-muted-foreground mb-1.5">Quick Presets</p>
            <div className="flex flex-wrap gap-1.5">
              {glp1Presets.map((p) => (
                <button key={p.label} onClick={() => applyGlp1Preset(p)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-display font-bold transition-colors ${
                    glp1Preset === p.label ? "bg-coral text-coral-foreground" : "bg-muted text-muted-foreground"
                  }`}>{p.label}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-display font-bold text-muted-foreground mb-1 block">Number of Pens</label>
            <input type="number" inputMode="decimal" value={inputs.injectNumPens || ""} onChange={(e) => setInput("injectNumPens", e.target.value)}
              placeholder="1" className={fieldClass} />
          </div>
          <div>
            <label className="text-xs font-display font-bold text-muted-foreground mb-1 block">mg per Pen</label>
            <div className="flex items-center gap-2">
              <input type="number" inputMode="decimal" value={inputs.injectMgPerPen || ""} onChange={(e) => setInput("injectMgPerPen", e.target.value)}
                placeholder="2" className={fieldClass} />
              <span className="text-xs font-display font-bold text-muted-foreground w-14 text-right">mg</span>
            </div>
          </div>
          <div>
            <label className="text-xs font-display font-bold text-muted-foreground mb-1 block">Dose per Week</label>
            <div className="flex items-center gap-2">
              <input type="number" inputMode="decimal" value={inputs.injectDosePerWeek || ""} onChange={(e) => setInput("injectDosePerWeek", e.target.value)}
                placeholder="0.25" className={fieldClass} />
              <span className="text-xs font-display font-bold text-muted-foreground w-14 text-right">mg/wk</span>
            </div>
          </div>
        </>
      )}

      {/* Other Injectable fields */}
      {medType === "other" && (
        <>
          <div>
            <label className="text-xs font-display font-bold text-muted-foreground mb-1 block">Total Quantity</label>
            <div className="flex items-center gap-2">
              <input type="number" inputMode="decimal" value={inputs.injectQty || ""} onChange={(e) => setInput("injectQty", e.target.value)}
                placeholder="10" className={fieldClass} />
              <span className="text-xs font-display font-bold text-muted-foreground w-14 text-right">units</span>
            </div>
          </div>
          <div>
            <label className="text-xs font-display font-bold text-muted-foreground mb-1 block">Dose per Day</label>
            <div className="flex items-center gap-2">
              <input type="number" inputMode="decimal" value={inputs.injectDosePerDay || ""} onChange={(e) => setInput("injectDosePerDay", e.target.value)}
                placeholder="1" className={fieldClass} />
              <span className="text-xs font-display font-bold text-muted-foreground w-14 text-right">/day</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default InjectableCalcFields;
