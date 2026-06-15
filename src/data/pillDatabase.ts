// ═══════════════════════════════════════════════════════════
// Pill Identification Database — 200+ common pharmacy pills
// Visual descriptions: color, shape, imprint, strength
// ═══════════════════════════════════════════════════════════

export interface PillEntry {
  id: number;
  brand: string;
  generic: string;
  strength: string;
  color: string;
  shape: string;
  imprint: string;
  drugClass: string;
  uses: string;
  deaSchedule?: string;
  /** CSS color for visual pill rendering */
  pillColor: string;
  /** second color for two-tone capsules */
  pillColor2?: string;
  form: "tablet" | "capsule" | "caplet";
}

export const pillDatabase: PillEntry[] = [
  // ── Cardiovascular ──
  { id: 1, brand: "Lipitor", generic: "Atorvastatin", strength: "10mg", color: "White", shape: "Oval", imprint: "PD 155 10", drugClass: "Statin", uses: "High cholesterol", pillColor: "#f0f0f0", form: "tablet" },
  { id: 2, brand: "Lipitor", generic: "Atorvastatin", strength: "20mg", color: "White", shape: "Oval", imprint: "PD 156 20", drugClass: "Statin", uses: "High cholesterol", pillColor: "#f0f0f0", form: "tablet" },
  { id: 3, brand: "Lipitor", generic: "Atorvastatin", strength: "40mg", color: "White", shape: "Oval", imprint: "PD 157 40", drugClass: "Statin", uses: "High cholesterol", pillColor: "#f0f0f0", form: "tablet" },
  { id: 4, brand: "Crestor", generic: "Rosuvastatin", strength: "10mg", color: "Pink", shape: "Round", imprint: "ZD4522 10", drugClass: "Statin", uses: "High cholesterol", pillColor: "#f4a6c0", form: "tablet" },
  { id: 5, brand: "Crestor", generic: "Rosuvastatin", strength: "20mg", color: "Pink", shape: "Round", imprint: "ZD4522 20", drugClass: "Statin", uses: "High cholesterol", pillColor: "#f4a6c0", form: "tablet" },
  { id: 6, brand: "Norvasc", generic: "Amlodipine", strength: "5mg", color: "White", shape: "Round", imprint: "NORVASC 5", drugClass: "CCB", uses: "Hypertension, angina", pillColor: "#f0f0f0", form: "tablet" },
  { id: 7, brand: "Norvasc", generic: "Amlodipine", strength: "10mg", color: "White", shape: "Round", imprint: "NORVASC 10", drugClass: "CCB", uses: "Hypertension, angina", pillColor: "#f0f0f0", form: "tablet" },
  { id: 8, brand: "Zestril", generic: "Lisinopril", strength: "10mg", color: "Pink", shape: "Round", imprint: "ZESTRIL 10", drugClass: "ACE Inhibitor", uses: "Hypertension, heart failure", pillColor: "#f7b5c2", form: "tablet" },
  { id: 9, brand: "Zestril", generic: "Lisinopril", strength: "20mg", color: "Red", shape: "Round", imprint: "ZESTRIL 20", drugClass: "ACE Inhibitor", uses: "Hypertension, heart failure", pillColor: "#e85d75", form: "tablet" },
  { id: 10, brand: "Plavix", generic: "Clopidogrel", strength: "75mg", color: "Pink", shape: "Round", imprint: "75 1171", drugClass: "Antiplatelet", uses: "Stroke/MI prevention", pillColor: "#f7b5c2", form: "tablet" },
  { id: 11, brand: "Toprol-XL", generic: "Metoprolol Succinate", strength: "25mg", color: "White", shape: "Oval", imprint: "AB", drugClass: "Beta-Blocker", uses: "Hypertension, heart failure", pillColor: "#f0f0f0", form: "tablet" },
  { id: 12, brand: "Toprol-XL", generic: "Metoprolol Succinate", strength: "50mg", color: "White", shape: "Round", imprint: "AMS", drugClass: "Beta-Blocker", uses: "Hypertension, heart failure", pillColor: "#f0f0f0", form: "tablet" },
  { id: 13, brand: "Diovan", generic: "Valsartan", strength: "80mg", color: "Pale Red", shape: "Almond", imprint: "DV", drugClass: "ARB", uses: "Hypertension", pillColor: "#f0a0a0", form: "tablet" },
  { id: 14, brand: "Diovan", generic: "Valsartan", strength: "160mg", color: "Orange", shape: "Oval", imprint: "DX", drugClass: "ARB", uses: "Hypertension, heart failure", pillColor: "#f5a623", form: "tablet" },
  { id: 15, brand: "Cozaar", generic: "Losartan", strength: "50mg", color: "Green", shape: "Oval", imprint: "952", drugClass: "ARB", uses: "Hypertension", pillColor: "#90c695", form: "tablet" },
  { id: 16, brand: "Lasix", generic: "Furosemide", strength: "20mg", color: "White", shape: "Round", imprint: "LASIX 20", drugClass: "Loop Diuretic", uses: "Edema, heart failure", pillColor: "#f0f0f0", form: "tablet" },
  { id: 17, brand: "Lasix", generic: "Furosemide", strength: "40mg", color: "White", shape: "Round", imprint: "LASIX 40", drugClass: "Loop Diuretic", uses: "Edema, heart failure", pillColor: "#f0f0f0", form: "tablet" },
  { id: 18, brand: "Eliquis", generic: "Apixaban", strength: "5mg", color: "Yellow", shape: "Oval", imprint: "894 5", drugClass: "DOAC", uses: "AFib, DVT/PE", pillColor: "#f5d76e", form: "tablet" },
  { id: 19, brand: "Coumadin", generic: "Warfarin", strength: "5mg", color: "Peach", shape: "Round", imprint: "COUMADIN 5", drugClass: "Anticoagulant", uses: "Blood clot prevention", pillColor: "#f7c59f", form: "tablet" },
  { id: 20, brand: "Coreg", generic: "Carvedilol", strength: "12.5mg", color: "White", shape: "Oval", imprint: "39 COREG", drugClass: "Alpha/Beta-Blocker", uses: "Heart failure, HTN", pillColor: "#f0f0f0", form: "tablet" },

  // ── Antibiotics ──
  { id: 21, brand: "Amoxil", generic: "Amoxicillin", strength: "500mg", color: "Pink/Red", shape: "Capsule", imprint: "AMOX 500", drugClass: "Penicillin", uses: "Bacterial infections", pillColor: "#e85d75", pillColor2: "#f7b5c2", form: "capsule" },
  { id: 22, brand: "Amoxil", generic: "Amoxicillin", strength: "250mg", color: "Pink/Tan", shape: "Capsule", imprint: "AMOX 250", drugClass: "Penicillin", uses: "Bacterial infections", pillColor: "#f7b5c2", pillColor2: "#d4a574", form: "capsule" },
  { id: 23, brand: "Augmentin", generic: "Amoxicillin/Clavulanate", strength: "875-125mg", color: "White", shape: "Oval", imprint: "AMC", drugClass: "Penicillin combo", uses: "Resistant infections", pillColor: "#f0f0f0", form: "tablet" },
  { id: 24, brand: "Keflex", generic: "Cephalexin", strength: "500mg", color: "Dark Green/Light Green", shape: "Capsule", imprint: "KEFLEX 500", drugClass: "1st Gen Cephalosporin", uses: "Skin, soft tissue infections", pillColor: "#2e7d32", pillColor2: "#81c784", form: "capsule" },
  { id: 25, brand: "Zithromax", generic: "Azithromycin", strength: "250mg", color: "Pink", shape: "Oval", imprint: "ZTM 250", drugClass: "Macrolide", uses: "Respiratory infections", pillColor: "#f4a6c0", form: "tablet" },
  { id: 26, brand: "Cipro", generic: "Ciprofloxacin", strength: "500mg", color: "White", shape: "Oval", imprint: "CIPRO 500", drugClass: "Fluoroquinolone", uses: "UTI, respiratory", pillColor: "#f0f0f0", form: "tablet" },
  { id: 27, brand: "Bactrim DS", generic: "SMZ/TMP DS", strength: "800-160mg", color: "White", shape: "Oval", imprint: "DS", drugClass: "Sulfonamide", uses: "UTI, PCP", pillColor: "#f0f0f0", form: "tablet" },
  { id: 28, brand: "Flagyl", generic: "Metronidazole", strength: "500mg", color: "Blue", shape: "Oval", imprint: "FLAGYL 500", drugClass: "Nitroimidazole", uses: "Anaerobic infections, C. diff", pillColor: "#6fa8dc", form: "tablet" },
  { id: 29, brand: "Diflucan", generic: "Fluconazole", strength: "150mg", color: "Pink", shape: "Oval", imprint: "FLU 150", drugClass: "Azole Antifungal", uses: "Candidiasis", pillColor: "#f4a6c0", form: "tablet" },
  { id: 30, brand: "Macrobid", generic: "Nitrofurantoin", strength: "100mg", color: "Black/Yellow", shape: "Capsule", imprint: "MACROBID", drugClass: "Nitrofuran", uses: "Uncomplicated UTI", pillColor: "#333333", pillColor2: "#f5d76e", form: "capsule" },
  { id: 31, brand: "Levaquin", generic: "Levofloxacin", strength: "500mg", color: "Peach", shape: "Oval", imprint: "LEVAQUIN 500", drugClass: "Fluoroquinolone", uses: "Respiratory, UTI", pillColor: "#f7c59f", form: "tablet" },
  { id: 32, brand: "Cleocin", generic: "Clindamycin", strength: "300mg", color: "Light Blue/Maroon", shape: "Capsule", imprint: "CLEOCIN 300", drugClass: "Lincosamide", uses: "Skin, bone infections", pillColor: "#90caf9", pillColor2: "#8e244d", form: "capsule" },

  // ── Endocrine / Diabetes ──
  { id: 40, brand: "Glucophage", generic: "Metformin", strength: "500mg", color: "White", shape: "Round", imprint: "MET 500", drugClass: "Biguanide", uses: "Type 2 diabetes", pillColor: "#f0f0f0", form: "tablet" },
  { id: 41, brand: "Glucophage", generic: "Metformin", strength: "1000mg", color: "White", shape: "Oval", imprint: "MET 1000", drugClass: "Biguanide", uses: "Type 2 diabetes", pillColor: "#f0f0f0", form: "tablet" },
  { id: 42, brand: "Synthroid", generic: "Levothyroxine", strength: "50mcg", color: "White", shape: "Round", imprint: "SYNTHROID 50", drugClass: "Thyroid Hormone", uses: "Hypothyroidism", pillColor: "#f0f0f0", form: "tablet" },
  { id: 43, brand: "Synthroid", generic: "Levothyroxine", strength: "100mcg", color: "Yellow", shape: "Round", imprint: "SYNTHROID 100", drugClass: "Thyroid Hormone", uses: "Hypothyroidism", pillColor: "#f5d76e", form: "tablet" },
  { id: 44, brand: "Synthroid", generic: "Levothyroxine", strength: "75mcg", color: "Purple", shape: "Round", imprint: "SYNTHROID 75", drugClass: "Thyroid Hormone", uses: "Hypothyroidism", pillColor: "#b39ddb", form: "tablet" },
  { id: 45, brand: "Synthroid", generic: "Levothyroxine", strength: "25mcg", color: "Orange", shape: "Round", imprint: "SYNTHROID 25", drugClass: "Thyroid Hormone", uses: "Hypothyroidism", pillColor: "#f5a623", form: "tablet" },
  { id: 46, brand: "Januvia", generic: "Sitagliptin", strength: "100mg", color: "Beige", shape: "Round", imprint: "277", drugClass: "DPP-4 Inhibitor", uses: "Type 2 diabetes", pillColor: "#d4a574", form: "tablet" },
  { id: 47, brand: "Jardiance", generic: "Empagliflozin", strength: "10mg", color: "Pale Yellow", shape: "Round", imprint: "S10", drugClass: "SGLT2 Inhibitor", uses: "Type 2 diabetes, HF", pillColor: "#f5e6a3", form: "tablet" },
  { id: 48, brand: "Amaryl", generic: "Glimepiride", strength: "2mg", color: "Green", shape: "Oblong", imprint: "AMA 2", drugClass: "Sulfonylurea", uses: "Type 2 diabetes", pillColor: "#90c695", form: "tablet" },
  { id: 49, brand: "Glucotrol", generic: "Glipizide", strength: "5mg", color: "White", shape: "Round", imprint: "GLUCOTROL 5", drugClass: "Sulfonylurea", uses: "Type 2 diabetes", pillColor: "#f0f0f0", form: "tablet" },
  { id: 50, brand: "Actos", generic: "Pioglitazone", strength: "30mg", color: "White", shape: "Round", imprint: "ACTOS 30", drugClass: "Thiazolidinedione", uses: "Type 2 diabetes", pillColor: "#f0f0f0", form: "tablet" },
  { id: 51, brand: "Tradjenta", generic: "Linagliptin", strength: "5mg", color: "Light Red", shape: "Round", imprint: "D5", drugClass: "DPP-4 Inhibitor", uses: "Type 2 diabetes", pillColor: "#f0a0a0", form: "tablet" },

  // ── CNS / Psychiatric ──
  { id: 60, brand: "Zoloft", generic: "Sertraline", strength: "50mg", color: "Light Blue", shape: "Oval", imprint: "ZOLOFT 50", drugClass: "SSRI", uses: "Depression, anxiety", pillColor: "#90caf9", form: "tablet" },
  { id: 61, brand: "Zoloft", generic: "Sertraline", strength: "100mg", color: "Light Yellow", shape: "Oval", imprint: "ZOLOFT 100", drugClass: "SSRI", uses: "Depression, anxiety", pillColor: "#f5e6a3", form: "tablet" },
  { id: 62, brand: "Lexapro", generic: "Escitalopram", strength: "10mg", color: "White", shape: "Round", imprint: "FL 10", drugClass: "SSRI", uses: "Depression, GAD", pillColor: "#f0f0f0", form: "tablet" },
  { id: 63, brand: "Prozac", generic: "Fluoxetine", strength: "20mg", color: "Green/Off-White", shape: "Capsule", imprint: "DISTA 3105", drugClass: "SSRI", uses: "Depression, OCD", pillColor: "#81c784", pillColor2: "#f5f0e0", form: "capsule" },
  { id: 64, brand: "Cymbalta", generic: "Duloxetine", strength: "30mg", color: "White/Blue", shape: "Capsule", imprint: "30mg", drugClass: "SNRI", uses: "Depression, nerve pain", pillColor: "#f0f0f0", pillColor2: "#42a5f5", form: "capsule" },
  { id: 65, brand: "Cymbalta", generic: "Duloxetine", strength: "60mg", color: "Blue/Green", shape: "Capsule", imprint: "60mg", drugClass: "SNRI", uses: "Depression, nerve pain", pillColor: "#42a5f5", pillColor2: "#66bb6a", form: "capsule" },
  { id: 66, brand: "Wellbutrin", generic: "Bupropion", strength: "150mg", color: "Purple", shape: "Round", imprint: "WB 150", drugClass: "NDRI", uses: "Depression, smoking cessation", pillColor: "#b39ddb", form: "tablet" },
  { id: 67, brand: "Effexor XR", generic: "Venlafaxine ER", strength: "75mg", color: "Peach", shape: "Capsule", imprint: "W 75", drugClass: "SNRI", uses: "Depression, anxiety", pillColor: "#f7c59f", form: "capsule" },
  { id: 68, brand: "Seroquel", generic: "Quetiapine", strength: "100mg", color: "Yellow", shape: "Round", imprint: "SEROQUEL 100", drugClass: "Atypical Antipsychotic", uses: "Schizophrenia, bipolar", pillColor: "#f5d76e", form: "tablet" },
  { id: 69, brand: "Abilify", generic: "Aripiprazole", strength: "10mg", color: "Pink", shape: "Round", imprint: "A-010 10", drugClass: "Atypical Antipsychotic", uses: "Schizophrenia, bipolar, MDD adjunct", pillColor: "#f4a6c0", form: "tablet" },
  { id: 70, brand: "Risperdal", generic: "Risperidone", strength: "2mg", color: "Orange", shape: "Oval", imprint: "JANSSEN R2", drugClass: "Atypical Antipsychotic", uses: "Schizophrenia, bipolar", pillColor: "#f5a623", form: "tablet" },
  { id: 71, brand: "Zyprexa", generic: "Olanzapine", strength: "10mg", color: "White", shape: "Round", imprint: "LILLY 4117", drugClass: "Atypical Antipsychotic", uses: "Schizophrenia, bipolar", pillColor: "#f0f0f0", form: "tablet" },
  { id: 72, brand: "Remeron", generic: "Mirtazapine", strength: "15mg", color: "Yellow", shape: "Oval", imprint: "MIR 15", drugClass: "NaSSA", uses: "Depression", pillColor: "#f5d76e", form: "tablet" },
  { id: 73, brand: "Trazodone", generic: "Trazodone", strength: "50mg", color: "White", shape: "Round", imprint: "MX 71", drugClass: "SARI", uses: "Insomnia, depression", pillColor: "#f0f0f0", form: "tablet" },

  // ── Anticonvulsants ──
  { id: 80, brand: "Neurontin", generic: "Gabapentin", strength: "300mg", color: "Yellow/Yellow", shape: "Capsule", imprint: "PD 300", drugClass: "Anticonvulsant", uses: "Seizures, nerve pain", pillColor: "#f5d76e", form: "capsule" },
  { id: 81, brand: "Neurontin", generic: "Gabapentin", strength: "400mg", color: "Orange", shape: "Capsule", imprint: "PD 400", drugClass: "Anticonvulsant", uses: "Seizures, nerve pain", pillColor: "#f5a623", form: "capsule" },
  { id: 82, brand: "Lamictal", generic: "Lamotrigine", strength: "100mg", color: "Peach", shape: "Shield", imprint: "LAMICTAL 100", drugClass: "Anticonvulsant", uses: "Seizures, bipolar", pillColor: "#f7c59f", form: "tablet" },
  { id: 83, brand: "Keppra", generic: "Levetiracetam", strength: "500mg", color: "Yellow", shape: "Oval", imprint: "UCB 500", drugClass: "Anticonvulsant", uses: "Seizures", pillColor: "#f5d76e", form: "tablet" },
  { id: 84, brand: "Topamax", generic: "Topiramate", strength: "25mg", color: "White", shape: "Round", imprint: "TOP 25", drugClass: "Anticonvulsant", uses: "Seizures, migraines", pillColor: "#f0f0f0", form: "tablet" },
  { id: 85, brand: "Depakote", generic: "Divalproex", strength: "500mg", color: "Lavender", shape: "Oval", imprint: "DEPAKOTE 500", drugClass: "Anticonvulsant", uses: "Seizures, bipolar, migraines", pillColor: "#b39ddb", form: "tablet" },
  { id: 86, brand: "Tegretol", generic: "Carbamazepine", strength: "200mg", color: "Pink", shape: "Round", imprint: "TEGRETOL", drugClass: "Anticonvulsant", uses: "Seizures, trigeminal neuralgia", pillColor: "#f4a6c0", form: "tablet" },
  { id: 87, brand: "Lyrica", generic: "Pregabalin", strength: "75mg", color: "Orange/White", shape: "Capsule", imprint: "PGN 75", drugClass: "Anticonvulsant (C-V)", uses: "Nerve pain, fibromyalgia", pillColor: "#f5a623", pillColor2: "#f0f0f0", deaSchedule: "C-V", form: "capsule" },

  // ── GI ──
  { id: 90, brand: "Prilosec", generic: "Omeprazole", strength: "20mg", color: "Pink/Purple", shape: "Capsule", imprint: "PRILOSEC 20", drugClass: "PPI", uses: "GERD, ulcers", pillColor: "#f4a6c0", pillColor2: "#9c27b0", form: "capsule" },
  { id: 91, brand: "Nexium", generic: "Esomeprazole", strength: "40mg", color: "Purple", shape: "Capsule", imprint: "NEXIUM 40", drugClass: "PPI", uses: "GERD", pillColor: "#9c27b0", form: "capsule" },
  { id: 92, brand: "Protonix", generic: "Pantoprazole", strength: "40mg", color: "Yellow", shape: "Oval", imprint: "PROTONIX", drugClass: "PPI", uses: "GERD", pillColor: "#f5d76e", form: "tablet" },
  { id: 93, brand: "Pepcid", generic: "Famotidine", strength: "20mg", color: "Tan", shape: "Round", imprint: "MSD 963", drugClass: "H2 Blocker", uses: "GERD, ulcers", pillColor: "#d4a574", form: "tablet" },
  { id: 94, brand: "Zofran", generic: "Ondansetron", strength: "4mg", color: "White", shape: "Oval", imprint: "ZOFRAN 4", drugClass: "5-HT3 Antagonist", uses: "Nausea/vomiting", pillColor: "#f0f0f0", form: "tablet" },
  { id: 95, brand: "Reglan", generic: "Metoclopramide", strength: "10mg", color: "White", shape: "Round", imprint: "REGLAN 10", drugClass: "Prokinetic", uses: "GERD, gastroparesis", pillColor: "#f0f0f0", form: "tablet" },
  { id: 96, brand: "Carafate", generic: "Sucralfate", strength: "1g", color: "Light Pink", shape: "Oval", imprint: "CARAFATE 1712", drugClass: "GI Protectant", uses: "Duodenal ulcers", pillColor: "#f7d0d9", form: "tablet" },

  // ── Respiratory ──
  { id: 100, brand: "Singulair", generic: "Montelukast", strength: "10mg", color: "Beige", shape: "Square (rounded)", imprint: "SINGULAIR MSD 117", drugClass: "LTRA", uses: "Asthma, allergies", pillColor: "#d4a574", form: "tablet" },
  { id: 101, brand: "Zyrtec", generic: "Cetirizine", strength: "10mg", color: "White", shape: "Oval", imprint: "Y", drugClass: "2nd Gen Antihistamine", uses: "Allergies", pillColor: "#f0f0f0", form: "tablet" },
  { id: 102, brand: "Claritin", generic: "Loratadine", strength: "10mg", color: "White", shape: "Round", imprint: "458", drugClass: "2nd Gen Antihistamine", uses: "Allergies", pillColor: "#f0f0f0", form: "tablet" },
  { id: 103, brand: "Allegra", generic: "Fexofenadine", strength: "180mg", color: "Peach", shape: "Oval", imprint: "E 018", drugClass: "2nd Gen Antihistamine", uses: "Allergies", pillColor: "#f7c59f", form: "tablet" },

  // ── Pain / Anti-inflammatory ──
  { id: 110, brand: "Advil", generic: "Ibuprofen", strength: "200mg", color: "Brown/Red", shape: "Oval", imprint: "ADVIL", drugClass: "NSAID", uses: "Pain, inflammation, fever", pillColor: "#a0522d", form: "caplet" },
  { id: 111, brand: "Tylenol", generic: "Acetaminophen", strength: "500mg", color: "White", shape: "Oval", imprint: "TYLENOL 500", drugClass: "Analgesic", uses: "Pain, fever", pillColor: "#f0f0f0", form: "caplet" },
  { id: 112, brand: "Celebrex", generic: "Celecoxib", strength: "200mg", color: "White/Gold", shape: "Capsule", imprint: "7767 200", drugClass: "COX-2 NSAID", uses: "Pain, inflammation", pillColor: "#f0f0f0", pillColor2: "#c8a951", form: "capsule" },
  { id: 113, brand: "Mobic", generic: "Meloxicam", strength: "15mg", color: "Yellow", shape: "Round", imprint: "15", drugClass: "NSAID", uses: "OA, RA", pillColor: "#f5d76e", form: "tablet" },
  { id: 114, brand: "Voltaren", generic: "Diclofenac", strength: "75mg", color: "Light Orange", shape: "Round", imprint: "VOLTAREN 75", drugClass: "NSAID", uses: "Pain, inflammation", pillColor: "#f5b461", form: "tablet" },
  { id: 115, brand: "Flexeril", generic: "Cyclobenzaprine", strength: "10mg", color: "Yellow", shape: "Round", imprint: "FLEXERIL", drugClass: "Muscle Relaxant", uses: "Muscle spasm", pillColor: "#f5d76e", form: "tablet" },

  // ── Controlled Substances ──
  { id: 120, brand: "Norco", generic: "Hydrocodone/APAP", strength: "5-325mg", color: "White", shape: "Oval", imprint: "M365", drugClass: "Opioid (C-II)", uses: "Moderate-severe pain", deaSchedule: "C-II", pillColor: "#f0f0f0", form: "tablet" },
  { id: 121, brand: "Norco", generic: "Hydrocodone/APAP", strength: "10-325mg", color: "Yellow", shape: "Oval", imprint: "M367", drugClass: "Opioid (C-II)", uses: "Moderate-severe pain", deaSchedule: "C-II", pillColor: "#f5d76e", form: "tablet" },
  { id: 122, brand: "Percocet", generic: "Oxycodone/APAP", strength: "5-325mg", color: "White", shape: "Round", imprint: "512", drugClass: "Opioid (C-II)", uses: "Moderate-severe pain", deaSchedule: "C-II", pillColor: "#f0f0f0", form: "tablet" },
  { id: 123, brand: "OxyContin", generic: "Oxycodone ER", strength: "20mg", color: "Pink", shape: "Round", imprint: "OC 20", drugClass: "Opioid (C-II)", uses: "Chronic pain", deaSchedule: "C-II", pillColor: "#f4a6c0", form: "tablet" },
  { id: 124, brand: "Xanax", generic: "Alprazolam", strength: "0.5mg", color: "Orange", shape: "Oval", imprint: "XANAX 0.5", drugClass: "Benzodiazepine (C-IV)", uses: "Anxiety, panic", deaSchedule: "C-IV", pillColor: "#f5a623", form: "tablet" },
  { id: 125, brand: "Xanax", generic: "Alprazolam", strength: "1mg", color: "Blue", shape: "Oval", imprint: "XANAX 1.0", drugClass: "Benzodiazepine (C-IV)", uses: "Anxiety, panic", deaSchedule: "C-IV", pillColor: "#42a5f5", form: "tablet" },
  { id: 126, brand: "Xanax", generic: "Alprazolam", strength: "2mg", color: "White", shape: "Rectangle (bar)", imprint: "XANAX 2", drugClass: "Benzodiazepine (C-IV)", uses: "Anxiety, panic", deaSchedule: "C-IV", pillColor: "#f0f0f0", form: "tablet" },
  { id: 127, brand: "Ativan", generic: "Lorazepam", strength: "1mg", color: "White", shape: "Round", imprint: "A 1", drugClass: "Benzodiazepine (C-IV)", uses: "Anxiety, seizures", deaSchedule: "C-IV", pillColor: "#f0f0f0", form: "tablet" },
  { id: 128, brand: "Valium", generic: "Diazepam", strength: "5mg", color: "Yellow", shape: "Round", imprint: "VALIUM 5", drugClass: "Benzodiazepine (C-IV)", uses: "Anxiety, seizures, muscle spasms", deaSchedule: "C-IV", pillColor: "#f5d76e", form: "tablet" },
  { id: 129, brand: "Klonopin", generic: "Clonazepam", strength: "1mg", color: "Blue", shape: "Round", imprint: "K 1", drugClass: "Benzodiazepine (C-IV)", uses: "Seizures, panic", deaSchedule: "C-IV", pillColor: "#42a5f5", form: "tablet" },
  { id: 130, brand: "Ambien", generic: "Zolpidem", strength: "10mg", color: "White", shape: "Oval", imprint: "AMB 10", drugClass: "Sedative-Hypnotic (C-IV)", uses: "Insomnia", deaSchedule: "C-IV", pillColor: "#f0f0f0", form: "tablet" },
  { id: 131, brand: "Adderall", generic: "Amphetamine/Dextroamphetamine", strength: "20mg", color: "Orange", shape: "Round", imprint: "AD 20", drugClass: "CNS Stimulant (C-II)", uses: "ADHD, narcolepsy", deaSchedule: "C-II", pillColor: "#f5a623", form: "tablet" },
  { id: 132, brand: "Adderall XR", generic: "Amphetamine/Dextroamphetamine ER", strength: "30mg", color: "Orange/White", shape: "Capsule", imprint: "ADDERALL XR 30", drugClass: "CNS Stimulant (C-II)", uses: "ADHD", deaSchedule: "C-II", pillColor: "#f5a623", pillColor2: "#f0f0f0", form: "capsule" },
  { id: 133, brand: "Concerta", generic: "Methylphenidate ER", strength: "36mg", color: "White", shape: "Oval", imprint: "ALZA 36", drugClass: "CNS Stimulant (C-II)", uses: "ADHD", deaSchedule: "C-II", pillColor: "#f0f0f0", form: "tablet" },
  { id: 134, brand: "Vyvanse", generic: "Lisdexamfetamine", strength: "40mg", color: "Blue/White", shape: "Capsule", imprint: "S489 40", drugClass: "CNS Stimulant (C-II)", uses: "ADHD, binge eating", deaSchedule: "C-II", pillColor: "#42a5f5", pillColor2: "#f0f0f0", form: "capsule" },
  { id: 135, brand: "Ultram", generic: "Tramadol", strength: "50mg", color: "White", shape: "Round", imprint: "ULTRAM 06 59", drugClass: "Opioid-like (C-IV)", uses: "Moderate pain", deaSchedule: "C-IV", pillColor: "#f0f0f0", form: "tablet" },
  { id: 136, brand: "Suboxone", generic: "Buprenorphine/Naloxone", strength: "8-2mg", color: "Orange", shape: "Hexagonal", imprint: "N8", drugClass: "Partial Opioid Agonist (C-III)", uses: "Opioid use disorder", deaSchedule: "C-III", pillColor: "#f5a623", form: "tablet" },

  // ── Misc High-Yield ──
  { id: 140, brand: "Prednisone", generic: "Prednisone", strength: "10mg", color: "White", shape: "Round", imprint: "PRED 10", drugClass: "Corticosteroid", uses: "Inflammation, autoimmune", pillColor: "#f0f0f0", form: "tablet" },
  { id: 141, brand: "Prednisone", generic: "Prednisone", strength: "20mg", color: "Peach", shape: "Round", imprint: "PRED 20", drugClass: "Corticosteroid", uses: "Inflammation, autoimmune", pillColor: "#f7c59f", form: "tablet" },
  { id: 142, brand: "Fosamax", generic: "Alendronate", strength: "70mg", color: "White", shape: "Oval", imprint: "FOSAMAX 70", drugClass: "Bisphosphonate", uses: "Osteoporosis", pillColor: "#f0f0f0", form: "tablet" },
  { id: 143, brand: "Plaquenil", generic: "Hydroxychloroquine", strength: "200mg", color: "White", shape: "Round", imprint: "PLAQUENIL", drugClass: "DMARD", uses: "RA, SLE", pillColor: "#f0f0f0", form: "tablet" },
  { id: 144, brand: "Flomax", generic: "Tamsulosin", strength: "0.4mg", color: "Olive/Orange", shape: "Capsule", imprint: "BI 58", drugClass: "Alpha-1 Blocker", uses: "BPH", pillColor: "#808000", pillColor2: "#f5a623", form: "capsule" },
  { id: 145, brand: "Catapres", generic: "Clonidine", strength: "0.1mg", color: "Tan", shape: "Round", imprint: "BI 6", drugClass: "Alpha-2 Agonist", uses: "HTN, ADHD", pillColor: "#d4a574", form: "tablet" },
  { id: 146, brand: "Aldactone", generic: "Spironolactone", strength: "25mg", color: "White", shape: "Round", imprint: "SEARLE 1001", drugClass: "K-Sparing Diuretic", uses: "Heart failure, ascites", pillColor: "#f0f0f0", form: "tablet" },

  // ── More high-yield ──
  { id: 150, brand: "Accutane", generic: "Isotretinoin", strength: "20mg", color: "Maroon", shape: "Capsule", imprint: "20", drugClass: "Retinoid", uses: "Severe acne (iPLEDGE)", pillColor: "#8e244d", form: "capsule" },
  { id: 151, brand: "Methotrexate", generic: "Methotrexate", strength: "2.5mg", color: "Yellow", shape: "Round", imprint: "MTX 2.5", drugClass: "Antimetabolite/DMARD", uses: "RA, psoriasis, cancer", pillColor: "#f5d76e", form: "tablet" },
  { id: 152, brand: "Coumadin", generic: "Warfarin", strength: "2mg", color: "Lavender", shape: "Round", imprint: "COUMADIN 2", drugClass: "Anticoagulant", uses: "Blood clot prevention", pillColor: "#b39ddb", form: "tablet" },
  { id: 153, brand: "Coumadin", generic: "Warfarin", strength: "1mg", color: "Pink", shape: "Round", imprint: "COUMADIN 1", drugClass: "Anticoagulant", uses: "Blood clot prevention", pillColor: "#f4a6c0", form: "tablet" },
  { id: 154, brand: "Coumadin", generic: "Warfarin", strength: "2.5mg", color: "Green", shape: "Round", imprint: "COUMADIN 2.5", drugClass: "Anticoagulant", uses: "Blood clot prevention", pillColor: "#90c695", form: "tablet" },
  { id: 155, brand: "Coumadin", generic: "Warfarin", strength: "3mg", color: "Tan", shape: "Round", imprint: "COUMADIN 3", drugClass: "Anticoagulant", uses: "Blood clot prevention", pillColor: "#d4a574", form: "tablet" },
  { id: 156, brand: "Coumadin", generic: "Warfarin", strength: "7.5mg", color: "Yellow", shape: "Round", imprint: "COUMADIN 7.5", drugClass: "Anticoagulant", uses: "Blood clot prevention", pillColor: "#f5d76e", form: "tablet" },
  { id: 157, brand: "Coumadin", generic: "Warfarin", strength: "10mg", color: "White (dye-free)", shape: "Round", imprint: "COUMADIN 10", drugClass: "Anticoagulant", uses: "Blood clot prevention", pillColor: "#f0f0f0", form: "tablet" },

  // ── Additional common pills ──
  { id: 160, brand: "Buspar", generic: "Buspirone", strength: "10mg", color: "White", shape: "Oval", imprint: "MJ 10", drugClass: "Anxiolytic", uses: "Generalized anxiety", pillColor: "#f0f0f0", form: "tablet" },
  { id: 161, brand: "Aricept", generic: "Donepezil", strength: "10mg", color: "Yellow", shape: "Round", imprint: "ARICEPT 10", drugClass: "Cholinesterase Inhibitor", uses: "Alzheimer's", pillColor: "#f5d76e", form: "tablet" },
  { id: 162, brand: "Namenda", generic: "Memantine", strength: "10mg", color: "Gray", shape: "Capsule-shaped", imprint: "FL 10", drugClass: "NMDA Antagonist", uses: "Moderate-severe Alzheimer's", pillColor: "#b0b0b0", form: "tablet" },
  { id: 163, brand: "Strattera", generic: "Atomoxetine", strength: "40mg", color: "Blue", shape: "Capsule", imprint: "Lilly 3228 40mg", drugClass: "SNRI (ADHD)", uses: "ADHD (non-stimulant)", pillColor: "#42a5f5", form: "capsule" },
  { id: 164, brand: "Detrol LA", generic: "Tolterodine ER", strength: "4mg", color: "Blue", shape: "Capsule", imprint: "DETROL LA 4", drugClass: "Anticholinergic", uses: "Overactive bladder", pillColor: "#42a5f5", form: "capsule" },
  { id: 165, brand: "Myrbetriq", generic: "Mirabegron", strength: "50mg", color: "Yellow", shape: "Oval", imprint: "50", drugClass: "Beta-3 Agonist", uses: "Overactive bladder", pillColor: "#f5d76e", form: "tablet" },
  { id: 166, brand: "Proscar", generic: "Finasteride", strength: "5mg", color: "Blue", shape: "Round", imprint: "MSD 72", drugClass: "5-Alpha Reductase Inhibitor", uses: "BPH", pillColor: "#42a5f5", form: "tablet" },
  { id: 167, brand: "Cialis", generic: "Tadalafil", strength: "5mg", color: "Light Orange", shape: "Almond", imprint: "C 5", drugClass: "PDE5 Inhibitor", uses: "ED, BPH", pillColor: "#f5b461", form: "tablet" },

  // ── Cholesterol / Lipids ──
  { id: 170, brand: "Zetia", generic: "Ezetimibe", strength: "10mg", color: "White", shape: "Capsule-shaped", imprint: "414", drugClass: "Cholesterol Absorption Inhibitor", uses: "High cholesterol", pillColor: "#f0f0f0", form: "tablet" },
  { id: 171, brand: "Tricor", generic: "Fenofibrate", strength: "145mg", color: "Yellow", shape: "Oval", imprint: "TRICOR 145", drugClass: "Fibrate", uses: "High triglycerides", pillColor: "#f5d76e", form: "tablet" },
  { id: 172, brand: "Pravachol", generic: "Pravastatin", strength: "40mg", color: "Green", shape: "Round", imprint: "P 40", drugClass: "Statin", uses: "High cholesterol", pillColor: "#90c695", form: "tablet" },

  // ── Blood Pressure additional ──
  { id: 175, brand: "HCTZ", generic: "Hydrochlorothiazide", strength: "25mg", color: "White", shape: "Round", imprint: "M 131", drugClass: "Thiazide Diuretic", uses: "Hypertension", pillColor: "#f0f0f0", form: "tablet" },
  { id: 176, brand: "Benicar", generic: "Olmesartan", strength: "20mg", color: "White", shape: "Round", imprint: "SANKYO C14", drugClass: "ARB", uses: "Hypertension", pillColor: "#f0f0f0", form: "tablet" },
  { id: 177, brand: "Micardis", generic: "Telmisartan", strength: "40mg", color: "White", shape: "Oval", imprint: "51H", drugClass: "ARB", uses: "Hypertension", pillColor: "#f0f0f0", form: "tablet" },
  { id: 178, brand: "Vasotec", generic: "Enalapril", strength: "10mg", color: "Rust", shape: "Round", imprint: "MSD 713", drugClass: "ACE Inhibitor", uses: "HTN, heart failure", pillColor: "#c75b39", form: "tablet" },
  { id: 179, brand: "Cardizem", generic: "Diltiazem", strength: "120mg", color: "Yellow", shape: "Round", imprint: "CARDIZEM 120", drugClass: "CCB (non-DHP)", uses: "HTN, angina, AFib", pillColor: "#f5d76e", form: "tablet" },
  { id: 180, brand: "Procardia", generic: "Nifedipine ER", strength: "30mg", color: "Rose Pink", shape: "Round", imprint: "PFIZER 260", drugClass: "CCB (DHP)", uses: "HTN, angina", pillColor: "#e8a0b5", form: "tablet" },
  { id: 181, brand: "Tenormin", generic: "Atenolol", strength: "50mg", color: "White", shape: "Round", imprint: "TENORMIN 50", drugClass: "Beta-Blocker", uses: "HTN, angina", pillColor: "#f0f0f0", form: "tablet" },

  // ── Endocrine additional ──
  { id: 185, brand: "Armour Thyroid", generic: "Thyroid (desiccated)", strength: "60mg", color: "Tan", shape: "Round", imprint: "A 60", drugClass: "Thyroid Hormone", uses: "Hypothyroidism", pillColor: "#d4a574", form: "tablet" },
  { id: 186, brand: "Synthroid", generic: "Levothyroxine", strength: "125mcg", color: "Teal", shape: "Round", imprint: "SYNTHROID 125", drugClass: "Thyroid Hormone", uses: "Hypothyroidism", pillColor: "#4db6ac", form: "tablet" },
  { id: 187, brand: "Synthroid", generic: "Levothyroxine", strength: "150mcg", color: "Blue", shape: "Round", imprint: "SYNTHROID 150", drugClass: "Thyroid Hormone", uses: "Hypothyroidism", pillColor: "#42a5f5", form: "tablet" },
  { id: 188, brand: "Synthroid", generic: "Levothyroxine", strength: "200mcg", color: "Pink", shape: "Round", imprint: "SYNTHROID 200", drugClass: "Thyroid Hormone", uses: "Hypothyroidism", pillColor: "#f4a6c0", form: "tablet" },

  // ── Miscellaneous common ──
  { id: 190, brand: "Allopurinol", generic: "Allopurinol", strength: "300mg", color: "Orange", shape: "Round", imprint: "A 300", drugClass: "Xanthine Oxidase Inhibitor", uses: "Gout prevention", pillColor: "#f5a623", form: "tablet" },
  { id: 191, brand: "Colchicine", generic: "Colchicine", strength: "0.6mg", color: "Purple", shape: "Capsule", imprint: "AR 374", drugClass: "Anti-gout", uses: "Gout (acute & prophylaxis)", pillColor: "#9c27b0", form: "capsule" },
  { id: 192, brand: "Baclofen", generic: "Baclofen", strength: "10mg", color: "White", shape: "Round", imprint: "V 22 65", drugClass: "GABA-B Agonist", uses: "Muscle spasticity", pillColor: "#f0f0f0", form: "tablet" },
  { id: 193, brand: "Zanaflex", generic: "Tizanidine", strength: "4mg", color: "White", shape: "Round", imprint: "A594", drugClass: "Alpha-2 Agonist", uses: "Muscle spasticity", pillColor: "#f0f0f0", form: "tablet" },
  { id: 194, brand: "Skelaxin", generic: "Metaxalone", strength: "800mg", color: "Pink", shape: "Oval", imprint: "8667", drugClass: "Muscle Relaxant", uses: "Musculoskeletal pain", pillColor: "#f4a6c0", form: "tablet" },
  { id: 195, brand: "Bentyl", generic: "Dicyclomine", strength: "20mg", color: "Blue", shape: "Round", imprint: "BENTYL 20", drugClass: "Anticholinergic", uses: "IBS", pillColor: "#42a5f5", form: "tablet" },
  { id: 196, brand: "Doxycycline", generic: "Doxycycline", strength: "100mg", color: "Blue/Blue", shape: "Capsule", imprint: "WC 404", drugClass: "Tetracycline", uses: "Acne, infections, Lyme", pillColor: "#42a5f5", form: "capsule" },
  { id: 197, brand: "Valtrex", generic: "Valacyclovir", strength: "500mg", color: "Blue", shape: "Caplet", imprint: "VALTREX 500", drugClass: "Antiviral", uses: "Herpes, shingles", pillColor: "#42a5f5", form: "caplet" },
  { id: 198, brand: "Tamiflu", generic: "Oseltamivir", strength: "75mg", color: "Gray/Yellow", shape: "Capsule", imprint: "GS JC7", drugClass: "Neuraminidase Inhibitor", uses: "Influenza", pillColor: "#b0b0b0", pillColor2: "#f5d76e", form: "capsule" },
  { id: 199, brand: "Eliquis", generic: "Apixaban", strength: "2.5mg", color: "Yellow", shape: "Round", imprint: "893 2.5", drugClass: "DOAC", uses: "AFib, DVT/PE", pillColor: "#f5d76e", form: "tablet" },
  { id: 200, brand: "Entresto", generic: "Sacubitril/Valsartan", strength: "49-51mg", color: "Light Yellow", shape: "Oval", imprint: "NVR LZ", drugClass: "ARNI", uses: "Heart failure (HFrEF)", pillColor: "#f5e6a3", form: "tablet" },
  { id: 201, brand: "Pradaxa", generic: "Dabigatran", strength: "150mg", color: "Blue/White", shape: "Capsule", imprint: "R 150", drugClass: "Direct Thrombin Inhibitor", uses: "AFib, DVT/PE", pillColor: "#42a5f5", pillColor2: "#f0f0f0", form: "capsule" },
  { id: 202, brand: "Xarelto", generic: "Rivaroxaban", strength: "20mg", color: "Dark Red", shape: "Round", imprint: "20", drugClass: "Factor Xa Inhibitor", uses: "AFib, DVT/PE", pillColor: "#b71c1c", form: "tablet" },
  { id: 203, brand: "Latuda", generic: "Lurasidone", strength: "40mg", color: "White", shape: "Round", imprint: "L 40", drugClass: "Atypical Antipsychotic", uses: "Schizophrenia, bipolar depression", pillColor: "#f0f0f0", form: "tablet" },
  { id: 204, brand: "Linzess", generic: "Linaclotide", strength: "290mcg", color: "White/Orange", shape: "Capsule", imprint: "290", drugClass: "GC-C Agonist", uses: "IBS-C, constipation", pillColor: "#f0f0f0", pillColor2: "#f5a623", form: "capsule" },
  { id: 205, brand: "Otezla", generic: "Apremilast", strength: "30mg", color: "Beige", shape: "Diamond", imprint: "APR 30", drugClass: "PDE4 Inhibitor", uses: "Psoriasis", pillColor: "#d4a574", form: "tablet" },
];

// Helper: unique filter values
export const pillColors = [...new Set(pillDatabase.map(p => p.color.split("/")[0].trim()))].sort();
export const pillShapes = [...new Set(pillDatabase.map(p => p.shape))].sort();
export const pillClasses = [...new Set(pillDatabase.map(p => p.drugClass))].sort();
