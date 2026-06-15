export interface Drug {
  id: number;
  brand: string;
  generic: string;
  classification: string;
  commonUse: string;
  deaSchedule?: string;
  sideEffects?: string[];
  interactions?: string[];
  drugCategory?: string;
}

export interface Flashcard {
  id: number;
  category: string;
  question: string;
  answer: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: string;
}

// Re-export the full 200-drug list as topDrugs
export { topDrugs200 as topDrugs } from "./topDrugs200";

// Drug categories for filtering
export const drugCategories = [
  "All",
  "Cardiovascular",
  "Antibiotics",
  "Endocrine/Diabetes",
  "CNS/Psychiatric",
  "Pain/Anti-inflammatory",
  "GI/Acid",
  "Respiratory",
  "Controlled Substances",
  "Anticoagulants",
  "Hormones",
];

// ============================
// EXPANDED FLASHCARDS (120+)
// ============================
export const flashcards: Flashcard[] = [
  // ── TOP DRUGS: Cardiovascular ──
  { id: 1, category: "Top Drugs", question: "What is the generic name for Lipitor?", answer: "Atorvastatin — HMG-CoA Reductase Inhibitor (Statin). Used for high cholesterol. Key SE: muscle pain, liver enzyme elevation." },
  { id: 2, category: "Top Drugs", question: "What is the generic name for Crestor?", answer: "Rosuvastatin — Statin. Used for high cholesterol. Most potent statin. SE: myalgia, headache." },
  { id: 3, category: "Top Drugs", question: "What is the generic name for Zocor?", answer: "Simvastatin — Statin. High cholesterol. Max 40 mg due to myopathy risk. Avoid grapefruit juice." },
  { id: 4, category: "Top Drugs", question: "What is the generic name for Norvasc?", answer: "Amlodipine — Calcium Channel Blocker. Hypertension & angina. SE: peripheral edema, dizziness." },
  { id: 5, category: "Top Drugs", question: "What is the generic name for Zestril/Prinivil?", answer: "Lisinopril — ACE Inhibitor (-pril suffix). Hypertension & heart failure. SE: dry cough, hyperkalemia." },
  { id: 6, category: "Top Drugs", question: "What is the generic name for Plavix?", answer: "Clopidogrel — Antiplatelet. Prevents stroke & heart attack. Interaction: avoid omeprazole (reduces effectiveness)." },
  { id: 7, category: "Top Drugs", question: "What is the generic name for Toprol-XL?", answer: "Metoprolol Succinate — Beta-1 Selective Blocker (-olol suffix). Hypertension, heart failure. SE: bradycardia, fatigue." },
  { id: 8, category: "Top Drugs", question: "What is the generic name for Diovan?", answer: "Valsartan — ARB (-sartan suffix). Hypertension & heart failure. SE: dizziness, hyperkalemia." },
  { id: 9, category: "Top Drugs", question: "What is the generic name for Cozaar?", answer: "Losartan — ARB. Hypertension, diabetic nephropathy. Only ARB with uricosuric effect (lowers uric acid)." },
  { id: 10, category: "Top Drugs", question: "What is the generic name for Lasix?", answer: "Furosemide — Loop Diuretic. Edema & heart failure. SE: hypokalemia, ototoxicity. Take in morning." },
  { id: 11, category: "Top Drugs", question: "What is the generic name for Eliquis?", answer: "Apixaban — Factor Xa Inhibitor. DVT/PE prevention, AFib. No routine monitoring needed. SE: bleeding." },
  { id: 12, category: "Top Drugs", question: "What is the generic name for Coumadin?", answer: "Warfarin — Anticoagulant. Blood clot prevention. Monitor INR. Vitamin K is the antidote. Many drug/food interactions." },
  { id: 13, category: "Top Drugs", question: "What is the generic name for Entresto?", answer: "Sacubitril/Valsartan — ARNI. Heart failure (HFrEF). Must wait 36 hours after ACE inhibitor. SE: hypotension." },
  { id: 14, category: "Top Drugs", question: "What is the generic name for Coreg?", answer: "Carvedilol — Alpha/Beta Blocker. Heart failure, hypertension. Take with food. SE: dizziness, fatigue." },

  // ── TOP DRUGS: Antibiotics ──
  { id: 20, category: "Top Drugs", question: "What is the generic name for Amoxil?", answer: "Amoxicillin — Penicillin Antibiotic. Bacterial infections (ear, throat, UTI). SE: diarrhea, rash. Cross-allergy with cephalosporins." },
  { id: 21, category: "Top Drugs", question: "What is the generic name for Augmentin?", answer: "Amoxicillin/Clavulanate — Penicillin + Beta-Lactamase Inhibitor. Resistant infections. Clavulanate extends spectrum." },
  { id: 22, category: "Top Drugs", question: "What is the generic name for Keflex?", answer: "Cephalexin — 1st Gen Cephalosporin. Skin & soft tissue infections. Cross-allergy possible with penicillin (~1-2%)." },
  { id: 23, category: "Top Drugs", question: "What is the generic name for Zithromax (Z-Pack)?", answer: "Azithromycin — Macrolide Antibiotic. Respiratory & skin infections. 5-day course. SE: GI upset, QT prolongation." },
  { id: 24, category: "Top Drugs", question: "What is the generic name for Cipro?", answer: "Ciprofloxacin — Fluoroquinolone. UTI, respiratory infections. BLACK BOX: tendon rupture. Avoid antacids/dairy." },
  { id: 25, category: "Top Drugs", question: "What is the generic name for Bactrim?", answer: "Sulfamethoxazole/Trimethoprim (SMZ/TMP) — Sulfonamide. UTIs. SE: rash, photosensitivity. Avoid in sulfa allergy." },
  { id: 26, category: "Top Drugs", question: "What is the generic name for Flagyl?", answer: "Metronidazole — Nitroimidazole. Anaerobic infections, C. diff. AVOID alcohol (disulfiram-like reaction). SE: metallic taste." },
  { id: 27, category: "Top Drugs", question: "What is the brand name for Doxycycline?", answer: "Doxycycline (generic used as brand). Tetracycline antibiotic. Acne, Lyme disease. Take upright. Avoid dairy, antacids, sun." },
  { id: 28, category: "Top Drugs", question: "What is the generic name for Diflucan?", answer: "Fluconazole — Azole Antifungal. Candidiasis, fungal infections. Many drug interactions (CYP450 inhibitor)." },

  // ── TOP DRUGS: Endocrine / Diabetes ──
  { id: 30, category: "Top Drugs", question: "What is the generic name for Glucophage?", answer: "Metformin — Biguanide. Type 2 diabetes first-line. Does NOT cause hypoglycemia. Hold before contrast dye. SE: GI upset, lactic acidosis (rare)." },
  { id: 31, category: "Top Drugs", question: "What is the generic name for Synthroid?", answer: "Levothyroxine — Thyroid Hormone. Hypothyroidism. Take on empty stomach, 30-60 min before food. Separate from calcium/iron." },
  { id: 32, category: "Top Drugs", question: "What is the generic name for Januvia?", answer: "Sitagliptin — DPP-4 Inhibitor (-gliptin suffix). Type 2 diabetes. SE: pancreatitis risk. Generally well tolerated." },
  { id: 33, category: "Top Drugs", question: "What is the generic name for Ozempic?", answer: "Semaglutide — GLP-1 Receptor Agonist. Type 2 diabetes & weight loss. Subcutaneous injection weekly. SE: nausea, pancreatitis risk." },
  { id: 34, category: "Top Drugs", question: "What is the generic name for Jardiance?", answer: "Empagliflozin — SGLT2 Inhibitor (-gliflozin suffix). Type 2 diabetes, heart failure. SE: UTI, genital yeast infections, DKA risk." },
  { id: 35, category: "Top Drugs", question: "What is the generic name for Lantus?", answer: "Insulin Glargine — Long-Acting Insulin (basal). Clear solution, do NOT mix. Lasts ~24 hours. Give at same time daily." },
  { id: 36, category: "Top Drugs", question: "What is the generic name for Humalog?", answer: "Insulin Lispro — Rapid-Acting Insulin. Give within 15 min of meals. Onset ~15 min. Only insulin for IV use: Regular insulin." },
  { id: 37, category: "Top Drugs", question: "What insulin is the only one that can be given IV?", answer: "Regular Insulin (Humulin R). Intermediate-acting: NPH. Rapid-acting: Lispro, Aspart, Glulisine. Long-acting: Glargine, Detemir, Degludec." },

  // ── TOP DRUGS: CNS / Psychiatric ──
  { id: 40, category: "Top Drugs", question: "What is the generic name for Zoloft?", answer: "Sertraline — SSRI. Depression & anxiety. SE: nausea, sexual dysfunction. Avoid MAOIs. Black box warning: suicidality in youth." },
  { id: 41, category: "Top Drugs", question: "What is the generic name for Lexapro?", answer: "Escitalopram — SSRI. Depression & anxiety. Generally fewer side effects than other SSRIs. SE: nausea, insomnia." },
  { id: 42, category: "Top Drugs", question: "What is the generic name for Prozac?", answer: "Fluoxetine — SSRI. Depression, OCD, bulimia. Long half-life (~4-6 days). Strong CYP2D6 inhibitor." },
  { id: 43, category: "Top Drugs", question: "What is the generic name for Cymbalta?", answer: "Duloxetine — SNRI. Depression, neuropathic pain, fibromyalgia. Avoid in hepatic impairment. SE: nausea, dry mouth." },
  { id: 44, category: "Top Drugs", question: "What is the generic name for Wellbutrin?", answer: "Bupropion — NDRI. Depression & smoking cessation (Zyban). Does NOT cause sexual dysfunction or weight gain. Seizure risk at high doses." },
  { id: 45, category: "Top Drugs", question: "What is the generic name for Seroquel?", answer: "Quetiapine — Atypical Antipsychotic. Schizophrenia, bipolar, depression adjunct. SE: sedation, metabolic syndrome, weight gain." },
  { id: 46, category: "Top Drugs", question: "What is the generic name for Neurontin?", answer: "Gabapentin — Anticonvulsant/Analgesic. Seizures & nerve pain. Renal dose adjustment needed. SE: dizziness, drowsiness." },
  { id: 47, category: "Top Drugs", question: "What is the generic name for Lamictal?", answer: "Lamotrigine — Anticonvulsant. Seizures & bipolar maintenance. Must titrate slowly due to SJS risk. Valproic acid increases levels." },
  { id: 48, category: "Top Drugs", question: "What is the generic name for Adderall?", answer: "Amphetamine/Dextroamphetamine — CNS Stimulant (C-II). ADHD & narcolepsy. SE: insomnia, appetite loss, anxiety." },
  { id: 49, category: "Top Drugs", question: "What is the generic name for Concerta/Ritalin?", answer: "Methylphenidate — CNS Stimulant (C-II). ADHD. Concerta = extended release. SE: insomnia, appetite loss, tachycardia." },

  // ── TOP DRUGS: GI / Acid ──
  { id: 50, category: "Top Drugs", question: "What is the generic name for Prilosec?", answer: "Omeprazole — Proton Pump Inhibitor (PPI, -prazole suffix). GERD & ulcers. Take 30 min before meals. Interaction: clopidogrel." },
  { id: 51, category: "Top Drugs", question: "What is the generic name for Nexium?", answer: "Esomeprazole — PPI. GERD. S-isomer of omeprazole. Long-term risks: C. diff, B12/Mg deficiency, bone fractures." },
  { id: 52, category: "Top Drugs", question: "What is the generic name for Protonix?", answer: "Pantoprazole — PPI. GERD, erosive esophagitis. Available IV for hospital use. SE: headache, diarrhea." },
  { id: 53, category: "Top Drugs", question: "What is the generic name for Zofran?", answer: "Ondansetron — 5-HT3 Antagonist. Nausea/vomiting (chemo, post-op). SE: headache, QT prolongation. Avoid apomorphine." },
  { id: 54, category: "Top Drugs", question: "What is the generic name for Pepcid?", answer: "Famotidine — H2 Receptor Antagonist (-tidine suffix). GERD, peptic ulcers. Less potent than PPIs but faster onset." },

  // ── TOP DRUGS: Respiratory ──
  { id: 55, category: "Top Drugs", question: "What is the generic name for Ventolin/ProAir?", answer: "Albuterol — Short-Acting Beta-2 Agonist (SABA). Rescue inhaler for asthma/bronchospasm. SE: tremor, tachycardia." },
  { id: 56, category: "Top Drugs", question: "What is the generic name for Advair Diskus?", answer: "Fluticasone/Salmeterol — ICS/LABA. Asthma & COPD maintenance. Rinse mouth after use to prevent thrush." },
  { id: 57, category: "Top Drugs", question: "What is the generic name for Singulair?", answer: "Montelukast — Leukotriene Receptor Antagonist. Asthma & allergies. Take at bedtime. Black box: mood/behavioral changes." },
  { id: 58, category: "Top Drugs", question: "What is the generic name for Spiriva?", answer: "Tiotropium — LAMA. COPD maintenance. Once daily. SE: dry mouth, constipation, urinary retention." },

  // ── TOP DRUGS: Pain / Anti-inflammatory ──
  { id: 60, category: "Top Drugs", question: "What is the generic name for Advil/Motrin?", answer: "Ibuprofen — NSAID. Pain, inflammation, fever. SE: GI bleeding, renal impairment. Avoid with warfarin, ACE inhibitors." },
  { id: 61, category: "Top Drugs", question: "What is the generic name for Tylenol?", answer: "Acetaminophen — Analgesic/Antipyretic. NOT an NSAID (no anti-inflammatory effect). Max 4g/day. Hepatotoxicity in overdose. Antidote: N-acetylcysteine." },
  { id: 62, category: "Top Drugs", question: "What is the generic name for Celebrex?", answer: "Celecoxib — COX-2 Selective NSAID. Less GI risk than traditional NSAIDs. Still has CV risk. Sulfa allergy caution." },
  { id: 63, category: "Top Drugs", question: "What is the generic name for Vicodin/Norco?", answer: "Hydrocodone/APAP — Opioid (C-II). Moderate-severe pain. Max APAP 4g/day. SE: constipation, sedation, respiratory depression." },
  { id: 64, category: "Top Drugs", question: "What is the generic name for Flexeril?", answer: "Cyclobenzaprine — Muscle Relaxant. Short-term muscle spasm relief. Structurally related to TCAs. SE: drowsiness, dry mouth." },

  // ── TOP DRUGS: Controlled Substances ──
  { id: 65, category: "Top Drugs", question: "What is the generic name for Xanax?", answer: "Alprazolam — Benzodiazepine (C-IV). Anxiety & panic disorder. Short-acting. SE: drowsiness, dependence. Avoid alcohol & opioids." },
  { id: 66, category: "Top Drugs", question: "What is the generic name for Ambien?", answer: "Zolpidem — Sedative-Hypnotic (C-IV). Insomnia. Take immediately before bed. SE: complex sleep behaviors (sleep-walking, driving)." },
  { id: 67, category: "Top Drugs", question: "What is the generic name for Lyrica?", answer: "Pregabalin — Anticonvulsant (C-V). Neuropathic pain, fibromyalgia, seizures. Only C-V anticonvulsant. SE: dizziness, weight gain." },
  { id: 68, category: "Top Drugs", question: "What is the generic name for Suboxone?", answer: "Buprenorphine/Naloxone — Partial Opioid Agonist (C-III). Opioid use disorder treatment. Naloxone prevents IV abuse." },

  // ── TOP DRUGS: Misc High-Yield ──
  { id: 70, category: "Top Drugs", question: "What is the generic name for Humira?", answer: "Adalimumab — TNF-alpha Inhibitor (Biologic). RA, Crohn's, psoriasis. Refrigerate. Black box: infection risk, malignancy." },
  { id: 71, category: "Top Drugs", question: "What is the generic name for EpiPen?", answer: "Epinephrine — Sympathomimetic. Anaphylaxis (inject into outer thigh). Call 911 even after use. Store at room temperature." },
  { id: 72, category: "Top Drugs", question: "What is the generic name for Fosamax?", answer: "Alendronate — Bisphosphonate. Osteoporosis. Take first thing in morning, upright, with full glass of water. Wait 30 min before eating." },
  { id: 73, category: "Top Drugs", question: "What is the generic name for Accutane?", answer: "Isotretinoin — Retinoid. Severe cystic acne. iPLEDGE program required. Highly teratogenic. SE: dry skin, depression risk." },
  { id: 74, category: "Top Drugs", question: "What is the generic name for Restasis?", answer: "Cyclosporine (ophthalmic) — Immunomodulator. Dry eye disease. Wait 15 min before other eye drops. SE: burning, stinging." },

  // ── PHARMACY LAW ──
  { id: 80, category: "Pharmacy Law", question: "How long is a DEA Form 222 valid?", answer: "60 days from the date of issue. Used for ordering Schedule II controlled substances." },
  { id: 81, category: "Pharmacy Law", question: "What schedule drugs require a DEA 222 form?", answer: "Schedule II controlled substances (e.g., oxycodone, fentanyl, amphetamine)." },
  { id: 82, category: "Pharmacy Law", question: "How long must Schedule II records be maintained?", answer: "A minimum of 2 years (some states require 5+ years). Records must be readily retrievable." },
  { id: 83, category: "Pharmacy Law", question: "What does HIPAA stand for?", answer: "Health Insurance Portability and Accountability Act. Protects patient health information (PHI). Violations can result in fines up to $1.5M." },
  { id: 84, category: "Pharmacy Law", question: "What are the DEA Schedules I through V?", answer: "I: High abuse, no medical use (heroin, LSD). II: High abuse, medical use (oxycodone, Adderall). III: Moderate (Tylenol #3, testosterone). IV: Low abuse (Xanax, Ambien). V: Lowest (cough syrup with codeine)." },
  { id: 85, category: "Pharmacy Law", question: "What is the FDA recall classification system?", answer: "Class I: Serious/fatal consequences. Class II: Temporary/reversible health problems. Class III: Not likely to cause adverse health consequences." },
  { id: 86, category: "Pharmacy Law", question: "What is the Orange Book?", answer: "FDA publication listing approved drugs with therapeutic equivalence ratings. 'A' rated = therapeutically equivalent, 'B' rated = not therapeutically equivalent." },
  { id: 87, category: "Pharmacy Law", question: "What is a DAW code?", answer: "Dispense As Written. DAW 0 = no product selection indicated. DAW 1 = physician requests brand. DAW 2 = patient requests brand." },
  { id: 88, category: "Pharmacy Law", question: "How long is a C-II prescription valid?", answer: "Varies by state. No federal expiration but many states require filling within 6 months. No refills allowed on C-II." },
  { id: 89, category: "Pharmacy Law", question: "What are partial fill rules for C-II?", answer: "Remaining portion must be dispensed within 72 hours. Exception: LTCF patients and terminally ill — can be partially filled for up to 60 days." },
  { id: 90, category: "Pharmacy Law", question: "What is USP 797?", answer: "Standards for sterile compounding. Covers beyond-use dating (BUD), clean room requirements, garbing, and personnel training." },
  { id: 91, category: "Pharmacy Law", question: "What is USP 800?", answer: "Standards for handling hazardous drugs. Covers receiving, storage, compounding, dispensing, and disposal of hazardous drugs." },
  { id: 92, category: "Pharmacy Law", question: "What is the Combat Methamphetamine Epidemic Act?", answer: "Limits pseudoephedrine purchases to 3.6g/day and 9g/month. Must be sold behind counter with ID and logbook." },
  { id: 93, category: "Pharmacy Law", question: "What is Tall Man Lettering?", answer: "FDA-recommended method of using uppercase letters to differentiate look-alike drug names. E.g., hydrOXYzine vs. hydrALAZINE." },

  // ── PHARMACY MATH ──
  { id: 100, category: "Pharmacy Math", question: "How many mL are in 1 fluid ounce?", answer: "30 mL (29.5735 mL precisely). 1 pint = 473 mL. 1 gallon = 3,785 mL." },
  { id: 101, category: "Pharmacy Math", question: "What is the Days Supply formula?", answer: "Days Supply = Total Quantity Dispensed ÷ Daily Dose. Example: 30 tabs ÷ 3/day (TID) = 10 days." },
  { id: 102, category: "Pharmacy Math", question: "Convert 1 grain to milligrams.", answer: "1 grain = 64.8 mg (often rounded to 65 mg). Aspirin 5 gr = 325 mg." },
  { id: 103, category: "Pharmacy Math", question: "What is the Alligation formula?", answer: "Used to mix two concentrations to get a desired strength. Draw a tic-tac-toe grid: Higher-Desired = parts of lower, Desired-Lower = parts of higher." },
  { id: 104, category: "Pharmacy Math", question: "What is the dilution formula?", answer: "C1 × V1 = C2 × V2. (Initial concentration × initial volume = final concentration × final volume)." },
  { id: 105, category: "Pharmacy Math", question: "How many mg are in 1 g?", answer: "1 g = 1,000 mg. 1 kg = 1,000 g. 1 mg = 1,000 mcg." },
  { id: 106, category: "Pharmacy Math", question: "How many mL in 1 teaspoon and 1 tablespoon?", answer: "1 teaspoon (tsp) = 5 mL. 1 tablespoon (tbsp) = 15 mL. 3 teaspoons = 1 tablespoon." },
  { id: 107, category: "Pharmacy Math", question: "What is Clark's Rule for pediatric dosing?", answer: "Child's dose = (Weight in lbs ÷ 150) × Adult dose. Used for children based on weight." },
  { id: 108, category: "Pharmacy Math", question: "What is Young's Rule for pediatric dosing?", answer: "Child's dose = (Age in years ÷ (Age + 12)) × Adult dose. Used for children based on age." },
  { id: 109, category: "Pharmacy Math", question: "How do you calculate a percentage strength?", answer: "% w/v = (grams of solute ÷ mL of solution) × 100. Example: 5 g in 100 mL = 5% solution." },
  { id: 110, category: "Pharmacy Math", question: "Convert 2.5 kg to pounds.", answer: "1 kg = 2.2 lbs. So 2.5 kg × 2.2 = 5.5 lbs." },
  { id: 111, category: "Pharmacy Math", question: "How do you calculate an IV drip rate?", answer: "Drip rate (gtt/min) = (Volume in mL × Drop factor) ÷ Time in minutes. Common drop factors: 10, 15, 20, 60 gtt/mL." },
  { id: 112, category: "Pharmacy Math", question: "What does 1:1000 concentration mean?", answer: "1 g in 1,000 mL = 1 mg/mL. Epinephrine 1:1000 = 1 mg/mL (for IM/SubQ). 1:10,000 = 0.1 mg/mL (for IV)." },
];

// Import and merge expanded flashcards
import { expandedFlashcards } from "./flashcardsExpanded";
export const allFlashcards: Flashcard[] = [...flashcards, ...expandedFlashcards];

// ============================
// EXPANDED QUIZ QUESTIONS (90+)
// ============================
import { ptce2026Questions } from "./ptceQuestions2026";

const baseQuizQuestions: QuizQuestion[] = [
  // ── Pharmacy Law ──
  { id: 1, category: "Pharmacy Law", question: "Which DEA schedule has the HIGHEST abuse potential with NO accepted medical use?", options: ["Schedule I", "Schedule II", "Schedule III", "Schedule IV"], correctIndex: 0, explanation: "Schedule I substances (e.g., heroin, LSD, MDMA) have high abuse potential and no currently accepted medical use in the US." },
  { id: 2, category: "Pharmacy Law", question: "Which organization issues a pharmacy technician's national certification?", options: ["FDA", "DEA", "PTCB", "State Board of Pharmacy"], correctIndex: 2, explanation: "The Pharmacy Technician Certification Board (PTCB) administers the PTCE exam for national certification. ExCPT is the other national exam." },
  { id: 3, category: "Pharmacy Law", question: "Partial fills of Schedule II prescriptions must be dispensed within how many hours?", options: ["24 hours", "48 hours", "72 hours", "96 hours"], correctIndex: 2, explanation: "Remaining portions of a partially filled C-II prescription must be dispensed within 72 hours of the first partial fill." },
  { id: 4, category: "Pharmacy Law", question: "How many refills are allowed for a Schedule II controlled substance?", options: ["1 refill", "5 refills", "11 refills", "No refills"], correctIndex: 3, explanation: "Schedule II prescriptions cannot be refilled. A new prescription is required each time. C-III through C-V allow up to 5 refills within 6 months." },
  { id: 5, category: "Pharmacy Law", question: "A DEA Form 222 is used to order which schedule of controlled substances?", options: ["Schedule I only", "Schedule II", "Schedule III-V", "All schedules"], correctIndex: 1, explanation: "DEA Form 222 (or electronic equivalent) is required for ordering Schedule II controlled substances. It's valid for 60 days." },
  { id: 6, category: "Pharmacy Law", question: "What is the maximum amount of pseudoephedrine a customer can purchase per day?", options: ["1.8 g", "3.6 g", "7.5 g", "9 g"], correctIndex: 1, explanation: "Under the Combat Methamphetamine Epidemic Act, pseudoephedrine purchases are limited to 3.6 g per day and 9 g per month (7.5 g/month by mail)." },
  { id: 7, category: "Pharmacy Law", question: "Which FDA recall class indicates a product may cause serious or fatal consequences?", options: ["Class I", "Class II", "Class III", "Market Withdrawal"], correctIndex: 0, explanation: "Class I recalls are the most serious: the product could cause serious adverse health consequences or death." },
  { id: 8, category: "Pharmacy Law", question: "What does DAW 1 mean on a prescription?", options: ["No product selection indicated", "Physician requests brand", "Patient requests brand", "Pharmacist selects product"], correctIndex: 1, explanation: "DAW 1 = Substitution not allowed by prescriber. The physician specifically requests the brand-name product." },
  { id: 9, category: "Pharmacy Law", question: "How many refills are allowed for Schedule III-V medications?", options: ["No refills", "Up to 3 in 6 months", "Up to 5 in 6 months", "Up to 11 in 12 months"], correctIndex: 2, explanation: "C-III through C-V prescriptions may be refilled up to 5 times within 6 months of the original date written." },
  { id: 10, category: "Pharmacy Law", question: "Which USP chapter covers sterile compounding?", options: ["USP 795", "USP 797", "USP 800", "USP 825"], correctIndex: 1, explanation: "USP <797> covers sterile compounding standards including cleanroom requirements, BUD, and garbing procedures. USP <795> covers non-sterile." },
  { id: 11, category: "Pharmacy Law", question: "What is the purpose of the FDA's Orange Book?", options: ["List of recalled drugs", "Therapeutic equivalence evaluations", "Drug pricing guide", "Controlled substance schedules"], correctIndex: 1, explanation: "The Orange Book lists FDA-approved drugs with therapeutic equivalence ratings. 'A' rated products are considered therapeutically equivalent." },
  { id: 12, category: "Pharmacy Law", question: "Under HIPAA, what is the maximum penalty for a willful violation?", options: ["$10,000", "$50,000", "$100,000", "$250,000 and up to 10 years imprisonment"], correctIndex: 3, explanation: "Willful HIPAA violations with intent to sell PHI can result in fines up to $250,000 and up to 10 years of imprisonment." },

  // ── Top Drugs / Medications ──
  { id: 20, category: "Top Drugs", question: "What is the generic name for Lipitor?", options: ["Atorvastatin", "Simvastatin", "Rosuvastatin", "Pravastatin"], correctIndex: 0, explanation: "Lipitor = Atorvastatin, a statin (HMG-CoA reductase inhibitor) used to lower cholesterol. All statins end in '-statin'." },
  { id: 21, category: "Top Drugs", question: "Which drug class does amoxicillin belong to?", options: ["Cephalosporin", "Penicillin", "Macrolide", "Fluoroquinolone"], correctIndex: 1, explanation: "Amoxicillin (Amoxil) is a penicillin antibiotic. Cephalosporins include cephalexin. Macrolides include azithromycin. Fluoroquinolones include ciprofloxacin." },
  { id: 22, category: "Top Drugs", question: "What is the brand name for Omeprazole?", options: ["Nexium", "Prilosec", "Prevacid", "Protonix"], correctIndex: 1, explanation: "Omeprazole = Prilosec. Nexium = Esomeprazole. Prevacid = Lansoprazole. Protonix = Pantoprazole. All are PPIs (-prazole)." },
  { id: 23, category: "Top Drugs", question: "Which drug is an ACE Inhibitor?", options: ["Amlodipine", "Metoprolol", "Lisinopril", "Losartan"], correctIndex: 2, explanation: "Lisinopril (Zestril/Prinivil) is an ACE Inhibitor. Tip: ACE inhibitors end in '-pril'. Losartan is an ARB (-sartan)." },
  { id: 24, category: "Top Drugs", question: "What class of drug is Metoprolol?", options: ["ACE Inhibitor", "Calcium Channel Blocker", "Beta Blocker", "ARB"], correctIndex: 2, explanation: "Metoprolol (Toprol-XL, Lopressor) is a Beta-1 Selective Blocker. Tip: Beta blockers end in '-olol'." },
  { id: 25, category: "Top Drugs", question: "What is the generic name for Xanax?", options: ["Diazepam", "Lorazepam", "Alprazolam", "Clonazepam"], correctIndex: 2, explanation: "Xanax = Alprazolam (C-IV benzodiazepine). Valium = Diazepam. Ativan = Lorazepam. Klonopin = Clonazepam." },
  { id: 26, category: "Top Drugs", question: "Which statin should NOT be taken with grapefruit juice?", options: ["Rosuvastatin", "Pravastatin", "Simvastatin", "All statins"], correctIndex: 2, explanation: "Simvastatin (Zocor) and atorvastatin are metabolized by CYP3A4 and interact with grapefruit. Rosuvastatin and pravastatin are safer choices." },
  { id: 27, category: "Top Drugs", question: "What is the antidote for acetaminophen (Tylenol) overdose?", options: ["Naloxone", "Flumazenil", "N-acetylcysteine", "Vitamin K"], correctIndex: 2, explanation: "N-acetylcysteine (NAC, brand: Mucomyst/Acetadote) is the antidote for acetaminophen toxicity. Must give within 8 hours for best efficacy." },
  { id: 28, category: "Top Drugs", question: "Which drug interaction is CONTRAINDICATED with nitroglycerin?", options: ["Metformin", "Sildenafil (Viagra)", "Amoxicillin", "Metoprolol"], correctIndex: 1, explanation: "PDE5 inhibitors (sildenafil, tadalafil) + nitrates = severe, potentially fatal hypotension. ABSOLUTE contraindication." },
  { id: 29, category: "Top Drugs", question: "What is the brand name for Semaglutide (injectable)?", options: ["Victoza", "Trulicity", "Ozempic", "Byetta"], correctIndex: 2, explanation: "Ozempic = Semaglutide (injectable, weekly). Wegovy = Semaglutide for weight loss. Rybelsus = Semaglutide (oral). Victoza = Liraglutide." },
  { id: 30, category: "Top Drugs", question: "Which medication requires the iPLEDGE program?", options: ["Methotrexate", "Isotretinoin", "Clozapine", "Thalidomide"], correctIndex: 1, explanation: "Isotretinoin (Accutane) requires iPLEDGE due to severe teratogenicity. Requires pregnancy tests, two forms of contraception, and monthly check-ins." },
  { id: 31, category: "Top Drugs", question: "What suffix identifies ARB medications?", options: ["-pril", "-olol", "-sartan", "-statin"], correctIndex: 2, explanation: "ARBs end in '-sartan' (losartan, valsartan). ACE inhibitors end in '-pril'. Beta blockers end in '-olol'. Statins end in '-statin'." },
  { id: 32, category: "Top Drugs", question: "Which antibiotic causes a disulfiram-like reaction with alcohol?", options: ["Amoxicillin", "Azithromycin", "Metronidazole", "Cephalexin"], correctIndex: 2, explanation: "Metronidazole (Flagyl) causes severe nausea, vomiting, and flushing when combined with alcohol. Avoid alcohol during and 3 days after treatment." },
  { id: 33, category: "Top Drugs", question: "What is the first-line treatment for Type 2 diabetes?", options: ["Glipizide", "Metformin", "Insulin glargine", "Sitagliptin"], correctIndex: 1, explanation: "Metformin (Glucophage) is the first-line drug for Type 2 diabetes. It doesn't cause hypoglycemia and may help with weight loss. Hold before contrast dye." },
  { id: 34, category: "Top Drugs", question: "Which drug class has a BLACK BOX warning for tendon rupture?", options: ["Penicillins", "Tetracyclines", "Fluoroquinolones", "Macrolides"], correctIndex: 2, explanation: "Fluoroquinolones (ciprofloxacin, levofloxacin) carry a black box warning for tendonitis/tendon rupture, especially in patients >60, on corticosteroids, or with organ transplants." },
  { id: 35, category: "Top Drugs", question: "Levothyroxine (Synthroid) should be taken how?", options: ["With food and calcium", "At bedtime with milk", "On an empty stomach, 30-60 min before food", "With antacids"], correctIndex: 2, explanation: "Levothyroxine must be taken on an empty stomach, 30-60 minutes before breakfast. Calcium, iron, and antacids decrease absorption (separate by 4 hours)." },
  { id: 36, category: "Top Drugs", question: "What is the only insulin that can be given intravenously?", options: ["Insulin glargine (Lantus)", "Insulin lispro (Humalog)", "Regular insulin (Humulin R)", "Insulin NPH (Humulin N)"], correctIndex: 2, explanation: "Regular insulin (Humulin R) is the ONLY insulin that can be given IV. It's also the only clear insulin that is not rapid-acting. NPH is cloudy." },
  { id: 37, category: "Top Drugs", question: "Which SSRI is also approved for bulimia?", options: ["Sertraline", "Escitalopram", "Fluoxetine", "Paroxetine"], correctIndex: 2, explanation: "Fluoxetine (Prozac) is the only SSRI approved for bulimia nervosa. It has a long half-life of 4-6 days and is a strong CYP2D6 inhibitor." },
  { id: 38, category: "Top Drugs", question: "Which antidepressant is also marketed for smoking cessation?", options: ["Sertraline", "Bupropion", "Duloxetine", "Trazodone"], correctIndex: 1, explanation: "Bupropion (Wellbutrin for depression, Zyban for smoking cessation). It's an NDRI — unique because it doesn't cause sexual dysfunction or weight gain." },
  { id: 39, category: "Top Drugs", question: "What is the antidote for warfarin?", options: ["Protamine sulfate", "N-acetylcysteine", "Vitamin K (phytonadione)", "Naloxone"], correctIndex: 2, explanation: "Vitamin K (phytonadione) reverses warfarin. For life-threatening bleeding, also give 4-factor PCC or fresh frozen plasma. Protamine = heparin antidote." },
  { id: 40, category: "Top Drugs", question: "Alendronate (Fosamax) should be taken how?", options: ["At bedtime with food", "With dairy products", "First thing in AM, upright, with plain water", "Crushed and mixed with juice"], correctIndex: 2, explanation: "Bisphosphonates must be taken first thing in the morning with 6-8 oz plain water, remain upright for 30 minutes, and wait 30 min before eating to prevent esophageal irritation." },

  // ── Pharmacy Math ──
  { id: 50, category: "Pharmacy Math", question: "A prescription reads: Amoxicillin 500mg, #30, Sig: 1 cap TID. What is the days supply?", options: ["7 days", "10 days", "15 days", "30 days"], correctIndex: 1, explanation: "30 capsules ÷ 3 per day (TID = three times daily) = 10 days supply." },
  { id: 51, category: "Pharmacy Math", question: "How many milligrams are in 2.5 grams?", options: ["25 mg", "250 mg", "2,500 mg", "25,000 mg"], correctIndex: 2, explanation: "1 gram = 1,000 mg, so 2.5 g × 1,000 = 2,500 mg." },
  { id: 52, category: "Pharmacy Math", question: "If a patient needs 240mL of a solution dosed at 5mL TID, what is the days supply?", options: ["12 days", "16 days", "24 days", "48 days"], correctIndex: 1, explanation: "5 mL × 3 times daily = 15 mL per day. 240 mL ÷ 15 mL/day = 16 days." },
  { id: 53, category: "Pharmacy Math", question: "Convert 5 grams to milligrams.", options: ["50 mg", "500 mg", "5,000 mg", "50,000 mg"], correctIndex: 2, explanation: "1 g = 1,000 mg. 5 g × 1,000 = 5,000 mg." },
  { id: 54, category: "Pharmacy Math", question: "How many teaspoons are in a tablespoon?", options: ["2", "3", "4", "5"], correctIndex: 1, explanation: "3 teaspoons = 1 tablespoon. 1 tsp = 5 mL, 1 tbsp = 15 mL." },
  { id: 55, category: "Pharmacy Math", question: "A patient weighs 176 lbs. What is their weight in kg?", options: ["60 kg", "70 kg", "80 kg", "88 kg"], correctIndex: 2, explanation: "176 lbs ÷ 2.2 = 80 kg. Conversion: 1 kg = 2.2 lbs." },
  { id: 56, category: "Pharmacy Math", question: "How many mL are in 1 pint?", options: ["240 mL", "360 mL", "473 mL", "946 mL"], correctIndex: 2, explanation: "1 pint = 473 mL (≈480 mL). 1 quart = 946 mL. 1 gallon = 3,785 mL." },
  { id: 57, category: "Pharmacy Math", question: "What does 'Sig: i tab po bid' mean?", options: ["Take 1 tablet by mouth once daily", "Take 1 tablet by mouth twice daily", "Take 2 tablets by mouth daily", "Take 1 tablet under tongue twice daily"], correctIndex: 1, explanation: "i = 1, tab = tablet, po = by mouth (per os), bid = twice daily. So: Take 1 tablet by mouth twice daily." },
  { id: 58, category: "Pharmacy Math", question: "Using C1V1 = C2V2: How many mL of a 10% solution are needed to make 500mL of a 2% solution?", options: ["50 mL", "100 mL", "200 mL", "250 mL"], correctIndex: 1, explanation: "10% × V1 = 2% × 500 mL → V1 = (2 × 500) ÷ 10 = 100 mL of the 10% solution. Add QS to 500 mL with diluent." },
  { id: 59, category: "Pharmacy Math", question: "How many milligrams is 1 grain?", options: ["32.5 mg", "60 mg", "65 mg", "100 mg"], correctIndex: 2, explanation: "1 grain = 64.8 mg, commonly rounded to 65 mg. Aspirin 5 grains = 325 mg. Thyroid 1 grain = 60 mg (historical exception)." },
  { id: 60, category: "Pharmacy Math", question: "A 10 mL vial contains 250 mg of drug. How many mg per mL?", options: ["2.5 mg/mL", "25 mg/mL", "250 mg/mL", "0.25 mg/mL"], correctIndex: 1, explanation: "250 mg ÷ 10 mL = 25 mg/mL." },
  { id: 61, category: "Pharmacy Math", question: "What is 1:1000 concentration in mg/mL?", options: ["0.1 mg/mL", "1 mg/mL", "10 mg/mL", "100 mg/mL"], correctIndex: 1, explanation: "1:1000 = 1 g per 1,000 mL = 1,000 mg per 1,000 mL = 1 mg/mL. Epinephrine 1:1000 (for IM) = 1 mg/mL." },
  { id: 62, category: "Pharmacy Math", question: "A patient takes Metformin 500mg BID. How many tablets are needed for a 90-day supply?", options: ["90", "120", "180", "270"], correctIndex: 2, explanation: "BID = 2 tablets/day. 2 × 90 days = 180 tablets." },
  { id: 63, category: "Pharmacy Math", question: "An IV runs at 125 mL/hr. How many hours will a 1 liter bag last?", options: ["4 hours", "6 hours", "8 hours", "10 hours"], correctIndex: 2, explanation: "1 liter = 1,000 mL. 1,000 mL ÷ 125 mL/hr = 8 hours." },

  // ── More Top Drugs Questions ──
  { id: 70, category: "Top Drugs", question: "Which drug requires monitoring of INR levels?", options: ["Apixaban (Eliquis)", "Warfarin (Coumadin)", "Rivaroxaban (Xarelto)", "Enoxaparin (Lovenox)"], correctIndex: 1, explanation: "Warfarin requires regular INR monitoring (target usually 2-3). The newer anticoagulants (DOACs) like apixaban and rivaroxaban do NOT require routine monitoring." },
  { id: 71, category: "Top Drugs", question: "What is the reversal agent for heparin?", options: ["Vitamin K", "Protamine sulfate", "Naloxone", "Flumazenil"], correctIndex: 1, explanation: "Protamine sulfate reverses heparin and enoxaparin. Vitamin K reverses warfarin. Naloxone reverses opioids. Flumazenil reverses benzodiazepines." },
  { id: 72, category: "Top Drugs", question: "Which PPI interacts with clopidogrel (Plavix)?", options: ["Pantoprazole", "Omeprazole", "Rabeprazole", "Dexlansoprazole"], correctIndex: 1, explanation: "Omeprazole (and esomeprazole) inhibit CYP2C19, reducing clopidogrel's effectiveness. Pantoprazole is the preferred PPI with clopidogrel." },
  { id: 73, category: "Top Drugs", question: "Which of the following is a Schedule II controlled substance?", options: ["Alprazolam", "Tramadol", "Oxycodone", "Pregabalin"], correctIndex: 2, explanation: "Oxycodone (OxyContin) is Schedule II. Alprazolam = C-IV. Tramadol = C-IV. Pregabalin = C-V." },
  { id: 74, category: "Top Drugs", question: "Metformin should be held before which procedure?", options: ["Dental cleaning", "Contrast dye imaging", "Blood draw", "Eye exam"], correctIndex: 1, explanation: "Metformin should be held 48 hours before and after contrast dye procedures due to the risk of lactic acidosis from potential kidney damage." },
  { id: 75, category: "Top Drugs", question: "Which medication has a black box warning for mood/behavioral changes?", options: ["Montelukast (Singulair)", "Albuterol (Ventolin)", "Fluticasone (Flovent)", "Ipratropium (Atrovent)"], correctIndex: 0, explanation: "Montelukast (Singulair) has a black box warning for serious neuropsychiatric events including suicidal thinking and behavior." },
  { id: 76, category: "Top Drugs", question: "Tall Man Lettering differentiates which drug pair?", options: ["Amoxicillin / Ampicillin", "HydrOXYzine / HydrALAZINE", "Lisinopril / Losartan", "Omeprazole / Pantoprazole"], correctIndex: 1, explanation: "Tall Man Lettering: hydrOXYzine (antihistamine) vs hydrALAZINE (antihypertensive). This FDA-recommended strategy prevents look-alike/sound-alike drug errors." },
  { id: 77, category: "Top Drugs", question: "Which benzodiazepine has the longest half-life?", options: ["Alprazolam (Xanax)", "Lorazepam (Ativan)", "Diazepam (Valium)", "Temazepam (Restoril)"], correctIndex: 2, explanation: "Diazepam (Valium) has the longest half-life (~20-100 hours including active metabolites). Alprazolam and lorazepam are shorter-acting." },
  { id: 78, category: "Top Drugs", question: "What class of drug ends in '-flozin'?", options: ["DPP-4 Inhibitor", "SGLT2 Inhibitor", "GLP-1 Agonist", "Sulfonylurea"], correctIndex: 1, explanation: "SGLT2 inhibitors end in '-gliflozin': empagliflozin (Jardiance), dapagliflozin (Farxiga), canagliflozin (Invokana). They work by blocking glucose reabsorption in the kidney." },
  { id: 79, category: "Top Drugs", question: "Which antidepressant is commonly used off-label for insomnia?", options: ["Sertraline", "Bupropion", "Trazodone", "Venlafaxine"], correctIndex: 2, explanation: "Trazodone (Desyrel) is an SARI antidepressant frequently prescribed at low doses for insomnia due to its sedating properties." },
  { id: 80, category: "Top Drugs", question: "What is the maximum daily dose of acetaminophen for adults?", options: ["2 grams", "3 grams", "4 grams", "5 grams"], correctIndex: 2, explanation: "Maximum 4 g (4,000 mg) per day for healthy adults. Some guidelines recommend ≤3 g/day for elderly or those with liver disease. Overdose causes hepatotoxicity." },

  // ── Mixed / Clinical ──
  { id: 85, category: "Top Drugs", question: "Which drug suffix indicates a proton pump inhibitor?", options: ["-tidine", "-prazole", "-mycin", "-cillin"], correctIndex: 1, explanation: "PPIs end in '-prazole': omeprazole, esomeprazole, pantoprazole, lansoprazole, rabeprazole. H2 blockers end in '-tidine' (famotidine, ranitidine)." },
  { id: 86, category: "Top Drugs", question: "Albuterol (Ventolin) is classified as what type of drug?", options: ["LABA", "SABA", "LAMA", "ICS"], correctIndex: 1, explanation: "Albuterol is a Short-Acting Beta-2 Agonist (SABA) — the #1 rescue inhaler. LABA = salmeterol. LAMA = tiotropium. ICS = fluticasone." },
  { id: 87, category: "Pharmacy Law", question: "What is the Omnibus Budget Reconciliation Act (OBRA '90) requirement for pharmacists?", options: ["Drug pricing limits", "Prospective drug utilization review (DUR)", "DEA registration renewal", "Compounding standards"], correctIndex: 1, explanation: "OBRA '90 requires pharmacists to perform prospective DUR on Medicaid prescriptions, including checking for drug interactions, duplications, and appropriateness." },
  { id: 88, category: "Pharmacy Law", question: "How long must non-controlled prescription records be maintained?", options: ["1 year", "2 years", "5 years", "Varies by state (usually 2-5 years)"], correctIndex: 3, explanation: "Federal law requires 2 years for controlled substances. Non-controlled varies by state, typically 2-5 years. Always follow whichever requirement is stricter." },
  { id: 89, category: "Top Drugs", question: "Which insulin is cloudy in appearance?", options: ["Insulin glargine (Lantus)", "Insulin lispro (Humalog)", "Regular insulin (Humulin R)", "Insulin NPH (Humulin N)"], correctIndex: 3, explanation: "NPH is the ONLY cloudy insulin. All others (glargine, detemir, lispro, aspart, regular) are clear. Mnemonic: 'N' = Not clear." },
  { id: 90, category: "Top Drugs", question: "What is the reversal agent for benzodiazepine overdose?", options: ["Naloxone", "Flumazenil", "Protamine", "Atropine"], correctIndex: 1, explanation: "Flumazenil (Romazicon) reverses benzodiazepines. Naloxone (Narcan) reverses opioids. Know your antidotes for the PTCB exam!" },
];

export const quizQuestions: QuizQuestion[] = [...baseQuizQuestions, ...ptce2026Questions];



export const studyGuideTopics = [
  {
    id: "pharmacy-law",
    title: "Pharmacy Law & Regulations",
    icon: "⚖️",
    color: "coral" as const,
    items: [
      "DEA Schedules (I-V) and prescribing rules",
      "HIPAA privacy regulations",
      "DEA Form 222 and 224 requirements",
      "Controlled substance record keeping",
      "Prescription transfer rules",
      "Recall classifications (I, II, III)",
      "FDA Orange Book categories",
      "OBRA '90 requirements",
      "Combat Methamphetamine Epidemic Act",
      "USP 795, 797, and 800 standards",
    ]
  },
  {
    id: "pharmacy-math",
    title: "Pharmacy Calculations",
    icon: "🧮",
    color: "sky" as const,
    items: [
      "Days supply calculations",
      "Dosage conversions (metric, apothecary, household)",
      "Concentration & dilution (C1V1 = C2V2)",
      "Alligation method",
      "Percentage strength calculations",
      "Ratio/proportion problems",
      "Pediatric dosing (Clark's, Young's rule)",
      "IV flow rate calculations",
      "Ratio strengths (1:1000, 1:10000)",
      "Business math (markup, AWP, capitation)",
    ]
  },
  {
    id: "top-drugs",
    title: "Top 200 Drugs",
    icon: "💊",
    color: "primary" as const,
    items: [
      "Brand ↔ Generic name matching",
      "Drug classifications & suffixes (-pril, -olol, -statin, -sartan)",
      "Common side effects & interactions",
      "Controlled substance schedules (C-I to C-V)",
      "Look-alike/sound-alike (LASA) drugs & Tall Man Lettering",
      "Drug-food interactions (grapefruit, dairy, alcohol)",
      "Black box warnings (fluoroquinolones, SSRIs, montelukast)",
      "Antidotes (naloxone, flumazenil, vitamin K, NAC, protamine)",
    ]
  },
  {
    id: "sterile-compounding",
    title: "Sterile & Non-Sterile Compounding",
    icon: "🧪",
    color: "lavender" as const,
    items: [
      "USP 795 (non-sterile) guidelines",
      "USP 797 (sterile) guidelines",
      "Beyond-use dating (BUD)",
      "Laminar flow hood operation",
      "Aseptic technique",
      "Hazardous drug handling (USP 800)",
      "ISO classifications for cleanrooms",
      "Garbing order and procedures",
    ]
  },
  {
    id: "order-entry",
    title: "Order Entry & Processing",
    icon: "📋",
    color: "sunshine" as const,
    items: [
      "Prescription interpretation (Sig codes: QD, BID, TID, QID, PRN, QHS)",
      "DAW (Dispense as Written) codes 0-9",
      "Insurance & third-party billing",
      "Prior authorization process",
      "E-prescribing systems",
      "Medication reconciliation",
      "Lot numbers and NDC codes",
    ]
  },
];
