export interface MathProblem {
  id: number;
  category: string;
  difficulty: "Easy" | "Medium" | "Hard";
  question: string;
  hint: string;
  steps: string[];
  answer: string;
  options: string[];
  correctIndex: number;
}

export const mathProblems: MathProblem[] = [
  {
    id: 1,
    category: "Days Supply",
    difficulty: "Easy",
    question: "A prescription reads: Lisinopril 10mg #30, Sig: 1 tab PO QD. What is the days supply?",
    hint: "QD means once daily. Divide total quantity by doses per day.",
    steps: [
      "Identify: 30 tablets total, take 1 tablet daily (QD)",
      "Formula: Days Supply = Total Qty ÷ Daily Dose",
      "Calculation: 30 ÷ 1 = 30 days",
    ],
    answer: "30 days",
    options: ["10 days", "15 days", "30 days", "60 days"],
    correctIndex: 2,
  },
  {
    id: 2,
    category: "Days Supply",
    difficulty: "Medium",
    question: "Rx: Amoxicillin 250mg/5mL, Disp: 150mL, Sig: 5mL TID × 10 days. What is the days supply?",
    hint: "TID = 3 times daily. Find daily volume, then divide total by daily.",
    steps: [
      "Daily dose: 5 mL × 3 (TID) = 15 mL/day",
      "Days supply: 150 mL ÷ 15 mL/day = 10 days",
    ],
    answer: "10 days",
    options: ["5 days", "10 days", "15 days", "30 days"],
    correctIndex: 1,
  },
  {
    id: 3,
    category: "Conversions",
    difficulty: "Easy",
    question: "Convert 2.5 liters to milliliters.",
    hint: "1 liter = 1,000 milliliters",
    steps: [
      "1 L = 1,000 mL",
      "2.5 L × 1,000 = 2,500 mL",
    ],
    answer: "2,500 mL",
    options: ["250 mL", "2,500 mL", "25,000 mL", "25 mL"],
    correctIndex: 1,
  },
  {
    id: 4,
    category: "Conversions",
    difficulty: "Medium",
    question: "A patient weighs 176 lbs. What is their weight in kg?",
    hint: "1 kg = 2.2 lbs. Divide pounds by 2.2.",
    steps: [
      "Conversion: 1 kg = 2.2 lbs",
      "176 lbs ÷ 2.2 = 80 kg",
    ],
    answer: "80 kg",
    options: ["70 kg", "80 kg", "88 kg", "176 kg"],
    correctIndex: 1,
  },
  {
    id: 5,
    category: "Dosage Calculations",
    difficulty: "Medium",
    question: "A child weighs 44 lbs. The dose is 10 mg/kg/day in 2 divided doses. What is each dose?",
    hint: "Convert lbs to kg first, then calculate total daily dose and divide.",
    steps: [
      "Convert: 44 lbs ÷ 2.2 = 20 kg",
      "Daily dose: 20 kg × 10 mg/kg = 200 mg/day",
      "Each dose: 200 mg ÷ 2 = 100 mg per dose",
    ],
    answer: "100 mg per dose",
    options: ["50 mg", "100 mg", "200 mg", "220 mg"],
    correctIndex: 1,
  },
  {
    id: 6,
    category: "Concentration & Dilution",
    difficulty: "Hard",
    question: "How many mL of a 10% stock solution are needed to prepare 500 mL of a 2% solution?",
    hint: "Use C₁V₁ = C₂V₂ formula.",
    steps: [
      "Formula: C₁ × V₁ = C₂ × V₂",
      "10% × V₁ = 2% × 500 mL",
      "V₁ = (2 × 500) ÷ 10 = 100 mL",
    ],
    answer: "100 mL",
    options: ["50 mL", "100 mL", "200 mL", "250 mL"],
    correctIndex: 1,
  },
  {
    id: 7,
    category: "Compounding",
    difficulty: "Hard",
    question: "You need to compound 120g of a 3% hydrocortisone cream. How many grams of hydrocortisone powder are needed?",
    hint: "Percentage = (part/whole) × 100. Solve for part.",
    steps: [
      "3% means 3g per 100g of final product",
      "120g × 0.03 = 3.6g of hydrocortisone powder",
    ],
    answer: "3.6 g",
    options: ["1.2 g", "3.0 g", "3.6 g", "36 g"],
    correctIndex: 2,
  },
  {
    id: 8,
    category: "Conversions",
    difficulty: "Easy",
    question: "How many tablespoons are in 30 mL?",
    hint: "1 tablespoon = 15 mL",
    steps: [
      "1 tbsp = 15 mL",
      "30 mL ÷ 15 mL/tbsp = 2 tbsp",
    ],
    answer: "2 tablespoons",
    options: ["1 tbsp", "2 tbsp", "3 tbsp", "6 tbsp"],
    correctIndex: 1,
  },
  {
    id: 9,
    category: "Dosage Calculations",
    difficulty: "Hard",
    question: "Dopamine drip ordered at 5 mcg/kg/min for an 80 kg patient. Available: 400 mg/250 mL. What rate in mL/hr?",
    hint: "Find mcg/min, convert to mg/hr, then to mL/hr using concentration.",
    steps: [
      "Dose: 5 mcg/kg/min × 80 kg = 400 mcg/min",
      "Convert to mg/hr: 400 mcg/min × 60 min/hr = 24,000 mcg/hr = 24 mg/hr",
      "Concentration: 400 mg / 250 mL = 1.6 mg/mL",
      "Rate: 24 mg/hr ÷ 1.6 mg/mL = 15 mL/hr",
    ],
    answer: "15 mL/hr",
    options: ["10 mL/hr", "15 mL/hr", "20 mL/hr", "25 mL/hr"],
    correctIndex: 1,
  },
  {
    id: 10,
    category: "Days Supply",
    difficulty: "Hard",
    question: "Rx: Insulin glargine 100 units/mL, 10 mL vial. Sig: Inject 35 units SQ QHS. What is the days supply?",
    hint: "Total units in vial ÷ units per day.",
    steps: [
      "Total units: 100 units/mL × 10 mL = 1,000 units",
      "Daily use: 35 units/day",
      "Days supply: 1,000 ÷ 35 = 28.57 → 28 days",
    ],
    answer: "28 days",
    options: ["10 days", "28 days", "30 days", "100 days"],
    correctIndex: 1,
  },
];

export const mathCategories = ["All", "Days Supply", "Conversions", "Dosage Calculations", "Concentration & Dilution", "Compounding"];
