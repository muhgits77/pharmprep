export const injectableMedTypes = [
  { value: "insulin_vial", label: "Insulin Vial" },
  { value: "insulin_pen", label: "Insulin Pen" },
  { value: "glp1", label: "GLP-1 Pen (Ozempic, Wegovy, Mounjaro)" },
  { value: "other", label: "Other Injectable" },
];

export const glp1Presets = [
  { label: "Ozempic 0.25mg/wk", dosePerWeek: "0.25", mgPerPen: "2", numPens: "1" },
  { label: "Ozempic 0.5mg/wk", dosePerWeek: "0.5", mgPerPen: "2", numPens: "1" },
  { label: "Ozempic 1mg/wk", dosePerWeek: "1", mgPerPen: "4", numPens: "1" },
  { label: "Ozempic 2mg/wk", dosePerWeek: "2", mgPerPen: "8", numPens: "1" },
  { label: "Mounjaro 2.5mg/wk", dosePerWeek: "2.5", mgPerPen: "2.5", numPens: "4" },
  { label: "Wegovy 0.25mg/wk", dosePerWeek: "0.25", mgPerPen: "0.25", numPens: "4" },
];

export const insulinPresets = [
  { label: "10mL Vial (100u/mL)", quantity: "10", concentration: "100" },
  { label: "3mL Pen (100u/mL)", quantity: "3", concentration: "100" },
  { label: "3mL Pen (200u/mL)", quantity: "3", concentration: "200" },
  { label: "3mL Pen (300u/mL)", quantity: "3", concentration: "300" },
];

export function computeInjectable(inputs: Record<string, string>): { answer: string; steps: string[] } {
  const medType = inputs.injectMedType || "";
  const v = (key: string, label: string) => {
    const n = parseFloat(inputs[key] || "");
    if (isNaN(n)) throw new Error(`Please enter a valid number for ${label}`);
    if (n <= 0) throw new Error(`${label} must be greater than zero`);
    return n;
  };

  switch (medType) {
    case "insulin_vial": {
      const qty = v("injectQty", "Quantity (mL)");
      const conc = v("injectConc", "Concentration (units/mL)");
      const dose = v("injectDosePerDay", "Units per day");
      const totalUnits = qty * conc;
      const ds = totalUnits / dose;
      const rounded = Math.floor(ds);
      return {
        answer: `${rounded} days`,
        steps: [
          `Total units in vial: ${qty} mL × ${conc} units/mL = ${totalUnits} units`,
          `Daily usage: ${dose} units/day`,
          `Days' supply: ${totalUnits} ÷ ${dose} = ${ds.toFixed(2)}`,
          `Rounded down: ${rounded} days`,
        ],
      };
    }
    case "insulin_pen": {
      const numPens = v("injectNumPens", "Number of pens");
      const unitsPerPen = v("injectUnitsPerPen", "Units per pen");
      const dose = v("injectDosePerDay", "Units per day");
      const totalUnits = numPens * unitsPerPen;
      const ds = totalUnits / dose;
      const rounded = Math.floor(ds);
      return {
        answer: `${rounded} days`,
        steps: [
          `Total units: ${numPens} pen(s) × ${unitsPerPen} units/pen = ${totalUnits} units`,
          `Daily usage: ${dose} units/day`,
          `Days' supply: ${totalUnits} ÷ ${dose} = ${ds.toFixed(2)}`,
          `Rounded down: ${rounded} days`,
        ],
      };
    }
    case "glp1": {
      const numPens = v("injectNumPens", "Number of pens");
      const mgPerPen = v("injectMgPerPen", "mg per pen");
      const dosePerWeek = v("injectDosePerWeek", "Dose per week (mg)");
      const totalMg = numPens * mgPerPen;
      const weeks = totalMg / dosePerWeek;
      const days = Math.floor(weeks * 7);
      return {
        answer: `${days} days (${weeks.toFixed(1)} weeks)`,
        steps: [
          `Total medication: ${numPens} pen(s) × ${mgPerPen} mg/pen = ${totalMg} mg`,
          `Weekly dose: ${dosePerWeek} mg/week`,
          `Weeks' supply: ${totalMg} ÷ ${dosePerWeek} = ${weeks.toFixed(2)} weeks`,
          `Days' supply: ${weeks.toFixed(2)} × 7 = ${days} days`,
        ],
      };
    }
    case "other": {
      const qty = v("injectQty", "Total quantity");
      const dose = v("injectDosePerDay", "Dose per day");
      const ds = qty / dose;
      const rounded = Math.floor(ds);
      return {
        answer: `${rounded} days`,
        steps: [
          `Total quantity: ${qty}`,
          `Daily dose: ${dose}`,
          `Days' supply: ${qty} ÷ ${dose} = ${ds.toFixed(2)}`,
          `Rounded down: ${rounded} days`,
        ],
      };
    }
    default:
      throw new Error("Please select a medication type");
  }
}
