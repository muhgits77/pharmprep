export interface LawBullet {
  text: string;
  emoji?: string;
}

export interface FederalLaw {
  title: string;
  year: string;
  emoji: string;
  bullets: LawBullet[];
  keyTakeaway: string;
  quizLink?: string;
}

export interface StateTopic {
  title: string;
  emoji: string;
  bullets: LawBullet[];
  keyTakeaway: string;
}

export interface StateLaw {
  id: string;
  state: string;
  stateCode: string;
  topics: StateTopic[];
}

export const federalLaws: FederalLaw[] = [
  {
    title: "Pure Food and Drug Act",
    year: "1906",
    emoji: "🏛️",
    bullets: [
      { text: "First federal law regulating drugs & food in the US", emoji: "📜" },
      { text: "Prohibited adulterated and misbranded drugs/food products", emoji: "🚫" },
      { text: "Created the foundation for all future drug safety laws", emoji: "🧱" },
      { text: "Led to the creation of what became the FDA", emoji: "🔬" },
    ],
    keyTakeaway: "The OG drug safety law — banned fake & dangerous products. Foundation for the FDA.",
  },
  {
    title: "Federal Food, Drug, and Cosmetic Act (FD&C Act)",
    year: "1938",
    emoji: "⚖️",
    bullets: [
      { text: "Requires FDA approval before drugs can be marketed", emoji: "✅" },
      { text: "Drugs must be proven SAFE before sale", emoji: "🛡️" },
      { text: "Regulates labeling — must be accurate and not misleading", emoji: "🏷️" },
      { text: "Defines adulteration (contaminated) & misbranding (wrong labels)", emoji: "⚠️" },
      { text: "Prompted by sulfanilamide disaster (107 deaths from toxic solvent)", emoji: "💀" },
    ],
    keyTakeaway: "Drugs must be FDA-approved for SAFETY. No misleading labels. Triggered by a deadly drug disaster.",
  },
  {
    title: "Durham-Humphrey Amendment",
    year: "1951",
    emoji: "💊",
    bullets: [
      { text: "Created the distinction between Rx (legend) drugs and OTC drugs", emoji: "📋" },
      { text: "Legend drugs require a valid prescription from a licensed prescriber", emoji: "📝" },
      { text: "OTC drugs are safe for self-medication without a prescription", emoji: "🛒" },
      { text: "Allowed verbal (phone) prescriptions and refill authorizations", emoji: "📞" },
    ],
    keyTakeaway: "Split drugs into Rx vs. OTC. If it says 'Rx Only' on the label — that's this law!",
  },
  {
    title: "Kefauver-Harris Amendment",
    year: "1962",
    emoji: "🔬",
    bullets: [
      { text: "Drugs must now prove EFFICACY (it actually works) AND safety", emoji: "✅" },
      { text: "Manufacturers must report adverse drug reactions to FDA", emoji: "📊" },
      { text: "Required informed consent for clinical trial participants", emoji: "🤝" },
      { text: "Triggered by thalidomide tragedy (birth defects worldwide)", emoji: "⚠️" },
    ],
    keyTakeaway: "Not just safe — drugs must actually WORK. Adverse event reporting starts here.",
  },
  {
    title: "Controlled Substances Act (CSA)",
    year: "1970",
    emoji: "🔒",
    bullets: [
      { text: "Schedule I: High abuse, NO accepted medical use (heroin, LSD, ecstasy)", emoji: "🚫" },
      { text: "Schedule II: High abuse, HAS medical use (oxycodone, fentanyl, Adderall) — NO refills", emoji: "⚠️" },
      { text: "Schedule III: Moderate abuse (Tylenol w/ codeine, testosterone) — 5 refills in 6 months", emoji: "🔶" },
      { text: "Schedule IV: Lower abuse (benzodiazepines, zolpidem) — 5 refills in 6 months", emoji: "🔷" },
      { text: "Schedule V: Lowest abuse (Robitussin AC, Lyrica) — 5 refills in 6 months", emoji: "🟢" },
      { text: "DEA enforces; pharmacies need DEA registration (Form 224)", emoji: "🏢" },
    ],
    keyTakeaway: "Know your schedules cold! C-II = NO refills. C-III to C-V = 5 refills in 6 months.",
  },
  {
    title: "Poison Prevention Packaging Act (PPPA)",
    year: "1970",
    emoji: "👶",
    bullets: [
      { text: "Most Rx drugs must be dispensed in child-resistant containers", emoji: "🔐" },
      { text: "Exceptions: sublingual nitroglycerin, oral contraceptives, isosorbide dinitrate SL", emoji: "💊" },
      { text: "Patient or prescriber can REQUEST non-child-resistant packaging", emoji: "📝" },
      { text: "OTC products like aspirin also require child-resistant packaging", emoji: "🧴" },
    ],
    keyTakeaway: "Child-proof caps required! Exceptions: NTG sublingual, birth control. Patient can opt out.",
  },
  {
    title: "HIPAA",
    year: "1996",
    emoji: "🔏",
    bullets: [
      { text: "Protects patient Protected Health Information (PHI)", emoji: "🛡️" },
      { text: "Pharmacy staff must safeguard all patient data (electronic & paper)", emoji: "💻" },
      { text: "Patients have the right to access and request correction of their records", emoji: "📂" },
      { text: "Violations: fines up to $1.5 million per year per violation category", emoji: "💰" },
      { text: "Minimum necessary rule: only share what's needed for treatment/payment", emoji: "📏" },
    ],
    keyTakeaway: "Protect patient privacy AT ALL COSTS. Don't share PHI unless authorized. Huge fines!",
  },
  {
    title: "OBRA '90",
    year: "1990",
    emoji: "🗣️",
    bullets: [
      { text: "Pharmacists must OFFER counseling to Medicaid patients", emoji: "💬" },
      { text: "Requires prospective Drug Utilization Review (DUR) before dispensing", emoji: "🔍" },
      { text: "Pharmacies must maintain patient profiles", emoji: "📁" },
      { text: "Many states expanded this to ALL patients (not just Medicaid)", emoji: "👥" },
    ],
    keyTakeaway: "Offer to counsel Medicaid patients. DUR catches dangerous interactions before they happen.",
  },
  {
    title: "Drug Supply Chain Security Act (DSCSA)",
    year: "2013",
    emoji: "📦",
    bullets: [
      { text: "Track-and-trace system for prescription drugs through the supply chain", emoji: "🔗" },
      { text: "Prevents counterfeit, stolen, or contaminated drugs from reaching patients", emoji: "🚫" },
      { text: "Requires product serialization (unique serial number per package)", emoji: "🔢" },
      { text: "Must identify and handle suspect/illegitimate products", emoji: "🕵️" },
      { text: "Full electronic interoperable system required (phased implementation)", emoji: "💻" },
    ],
    keyTakeaway: "Every drug package gets a serial number. Goal: no counterfeits reach patients.",
  },
  {
    title: "Combat Methamphetamine Epidemic Act (CMEA)",
    year: "2005",
    emoji: "🧪",
    bullets: [
      { text: "Pseudoephedrine (PSE) products kept behind the counter", emoji: "🏪" },
      { text: "Buyers must show valid ID and sign a logbook", emoji: "🪪" },
      { text: "Daily limit: 3.6 g | Monthly limit: 9 g per person", emoji: "📊" },
      { text: "Mail-order limit: 7.5 g per month", emoji: "📬" },
    ],
    keyTakeaway: "PSE behind counter + logbook. Remember: 3.6g/day, 9g/month limits.",
  },
  {
    title: "FDA MedWatch & Recall System",
    year: "—",
    emoji: "🚨",
    bullets: [
      { text: "MedWatch: voluntary adverse event reporting by healthcare professionals", emoji: "📝" },
      { text: "Class I Recall: Serious adverse health consequences or death", emoji: "🔴" },
      { text: "Class II Recall: Temporary or reversible health problems", emoji: "🟡" },
      { text: "Class III Recall: Not likely to cause adverse health consequences", emoji: "🟢" },
      { text: "Pharmacies should report medication errors and product quality problems", emoji: "📋" },
    ],
    keyTakeaway: "Class I = most dangerous recall. MedWatch = how you report bad reactions to FDA.",
  },
  {
    title: "REMS, DEA Records & Other Key Rules",
    year: "—",
    emoji: "📚",
    bullets: [
      { text: "REMS (Risk Evaluation & Mitigation Strategies): extra safety for high-risk meds (e.g., iPLEDGE for isotretinoin, Clozapine REMS)", emoji: "⚠️" },
      { text: "DEA Form 222: ordering Schedule II substances (triplicate or electronic)", emoji: "📄" },
      { text: "DEA Form 224: pharmacy registration (renew every 3 years)", emoji: "🏥" },
      { text: "DEA Form 41: destruction/disposal of controlled substances", emoji: "🗑️" },
      { text: "C-II records must be kept separately or readily retrievable for 2+ years", emoji: "📁" },
      { text: "Report theft/loss of controlled substances to DEA immediately (Form 106)", emoji: "🚔" },
    ],
    keyTakeaway: "Know your DEA forms: 222 (order C-II), 224 (register pharmacy), 41 (destroy), 106 (theft).",
  },
];

export const stateLaws: StateLaw[] = [
  {
    id: "TN",
    state: "Tennessee",
    stateCode: "TN",
    topics: [
      {
        title: "Technician Registration",
        emoji: "📋",
        bullets: [
          { text: "Must register with the Tennessee Board of Pharmacy", emoji: "🏛️" },
          { text: "Requirements: application, background check, employer affidavit", emoji: "📝" },
          { text: "Must carry proof of registration while on duty", emoji: "🪪" },
          { text: "No explicit minimum age or education requirement in state rules (employer sets these)", emoji: "📌" },
          { text: "PTCB or ExCPT certification required within 12 months of registration", emoji: "🎓" },
          { text: "20 hours of CE every 2 years for renewal (biennial)", emoji: "📚" },
        ],
        keyTakeaway: "Register with TN Board + get PTCB/ExCPT certified within 12 months. Carry your registration!",
      },
      {
        title: "Technician Scope & Ratios",
        emoji: "👥",
        bullets: [
          { text: "Maximum 4:1 technician-to-pharmacist ratio in most settings", emoji: "📊" },
          { text: "Technicians assist under direct pharmacist supervision at all times", emoji: "👁️" },
          { text: "Techs CANNOT perform final verification on prescriptions (pharmacist duty)", emoji: "🚫" },
          { text: "Techs CAN: enter data, count/pour, label, manage inventory, process insurance", emoji: "✅" },
        ],
        keyTakeaway: "4:1 ratio. Techs do everything EXCEPT the final check — that's always the pharmacist.",
      },
      {
        title: "Controlled Substance Rules",
        emoji: "🔒",
        bullets: [
          { text: "Schedule II prescriptions valid for 30 days from date written in TN", emoji: "📅" },
          { text: "No refills on Schedule II (must get new Rx each time)", emoji: "🚫" },
          { text: "Schedule III-V: up to 5 refills within 6 months", emoji: "🔄" },
          { text: "TN uses a Prescription Drug Monitoring Program (PDMP) — CSMD database", emoji: "💻" },
          { text: "Follow the STRICTER of federal or state law when they differ", emoji: "⚖️" },
        ],
        keyTakeaway: "C-II valid 30 days in TN, no refills. Always follow whichever law is STRICTER.",
      },
      {
        title: "Prescription Transfers",
        emoji: "🔄",
        bullets: [
          { text: "Schedule III-V: may be transferred ONE time between pharmacies", emoji: "1️⃣" },
          { text: "Non-controlled Rx: can be transferred multiple times", emoji: "♾️" },
          { text: "Pharmacist-to-pharmacist transfer only (not tech-to-tech in most cases)", emoji: "👨‍⚕️" },
        ],
        keyTakeaway: "Controlled Rx = one transfer only. Non-controlled = transfer freely.",
      },
    ],
  },
  {
    id: "CA",
    state: "California",
    stateCode: "CA",
    topics: [
      {
        title: "Pharmacy Tech Licensure",
        emoji: "📋",
        bullets: [
          { text: "Must be licensed by California Board of Pharmacy (not just registered)", emoji: "🏛️" },
          { text: "Requires PTCB certification or approved training program completion", emoji: "🎓" },
          { text: "Background check mandatory", emoji: "🔍" },
        ],
        keyTakeaway: "CA requires actual licensure (stricter than most states). PTCB or training program needed.",
      },
      {
        title: "Tech-to-Pharmacist Ratio",
        emoji: "👥",
        bullets: [
          { text: "1:1 ratio for non-certified techs", emoji: "1️⃣" },
          { text: "2:1 for certified techs (in some settings with automation)", emoji: "2️⃣" },
        ],
        keyTakeaway: "Certification matters for ratio — certified techs get 2:1, non-certified only 1:1.",
      },
      {
        title: "CURES Database (PDMP)",
        emoji: "💻",
        bullets: [
          { text: "California's Prescription Drug Monitoring Program", emoji: "📊" },
          { text: "Must consult CURES before dispensing C-II to C-IV for first-time patients", emoji: "🔍" },
          { text: "Helps identify doctor-shopping and over-prescribing", emoji: "🕵️" },
        ],
        keyTakeaway: "Check CURES before dispensing controlled substances to new patients.",
      },
      {
        title: "Behind-the-Counter Access",
        emoji: "🏪",
        bullets: [
          { text: "Insulin and syringes available without Rx in California", emoji: "💉" },
          { text: "Naloxone (Narcan) available OTC at pharmacies", emoji: "🆘" },
        ],
        keyTakeaway: "CA allows insulin, syringes, and naloxone without a prescription.",
      },
    ],
  },
  {
    id: "TX",
    state: "Texas",
    stateCode: "TX",
    topics: [
      {
        title: "Pharmacy Tech Registration",
        emoji: "📋",
        bullets: [
          { text: "Register with Texas State Board of Pharmacy", emoji: "🏛️" },
          { text: "Must be certified (PTCB or ExCPT) within 2 years", emoji: "🎓" },
          { text: "20 hours CE every 2 years (1 hour must be law-related)", emoji: "📚" },
        ],
        keyTakeaway: "TX gives you 2 years to get certified. 20 CE hours biennial.",
      },
      {
        title: "Tech-to-Pharmacist Ratio",
        emoji: "👥",
        bullets: [
          { text: "Up to 4:1 ratio (5:1 if one is a pharmacy tech trainee)", emoji: "📊" },
          { text: "Must be under direct supervision of pharmacist", emoji: "👁️" },
        ],
        keyTakeaway: "4:1 standard, can go 5:1 with a trainee. Direct supervision required.",
      },
      {
        title: "Texas PMP (PDMP)",
        emoji: "💻",
        bullets: [
          { text: "Electronic Prescription Monitoring Program", emoji: "📊" },
          { text: "Mandatory check for Schedule II prescriptions", emoji: "🔍" },
        ],
        keyTakeaway: "Must check TX PMP before dispensing C-II meds.",
      },
      {
        title: "Dangerous Drug Act",
        emoji: "⚠️",
        bullets: [
          { text: "Defines dangerous drugs (Rx drugs that aren't controlled substances)", emoji: "💊" },
          { text: "Regulates labeling, record-keeping, and dispensing of these drugs", emoji: "📋" },
        ],
        keyTakeaway: "TX has extra rules for non-controlled Rx drugs under the Dangerous Drug Act.",
      },
    ],
  },
  {
    id: "FL",
    state: "Florida",
    stateCode: "FL",
    topics: [
      {
        title: "Pharmacy Tech Registration",
        emoji: "📋",
        bullets: [
          { text: "Must register with FL Board of Pharmacy", emoji: "🏛️" },
          { text: "PTCB not state-mandated, but most employers require it", emoji: "🎓" },
        ],
        keyTakeaway: "FL doesn't mandate PTCB by law, but good luck getting hired without it!",
      },
      {
        title: "Tech-to-Pharmacist Ratio",
        emoji: "👥",
        bullets: [
          { text: "No specific state ratio in statute", emoji: "📊" },
          { text: "Board guidance: reasonable supervision, typically 3:1 or 4:1 in practice", emoji: "👁️" },
        ],
        keyTakeaway: "FL has no hard ratio — pharmacist must ensure adequate supervision.",
      },
      {
        title: "E-FORCSE (PDMP)",
        emoji: "💻",
        bullets: [
          { text: "Electronic-Florida Online Reporting of Controlled Substances Evaluation", emoji: "📊" },
          { text: "Must check before dispensing C-II to C-IV", emoji: "🔍" },
        ],
        keyTakeaway: "Check E-FORCSE before dispensing controlled substances in FL.",
      },
      {
        title: "Pain Clinic / Pill Mill Rules",
        emoji: "🚨",
        bullets: [
          { text: "Strict pain clinic regulations after pill mill epidemic", emoji: "⚖️" },
          { text: "Requires registration and oversight for clinics dispensing controlled substances", emoji: "🏥" },
        ],
        keyTakeaway: "FL cracked down hard on pill mills — strict oversight on pain clinics.",
      },
    ],
  },
  {
    id: "NY",
    state: "New York",
    stateCode: "NY",
    topics: [
      {
        title: "Pharmacy Tech Registration",
        emoji: "📋",
        bullets: [
          { text: "Must register with NY State Education Department", emoji: "🏛️" },
          { text: "Certification not required by state but recommended", emoji: "🎓" },
        ],
        keyTakeaway: "NY registers through Education Dept (not a separate pharmacy board). Cert optional but smart.",
      },
      {
        title: "Tech-to-Pharmacist Ratio",
        emoji: "👥",
        bullets: [
          { text: "No specific statutory ratio", emoji: "📊" },
          { text: "Pharmacist responsible for adequate supervision based on workload", emoji: "👁️" },
        ],
        keyTakeaway: "NY trusts pharmacist judgment on supervision — no hard cap.",
      },
      {
        title: "I-STOP / PMP (PDMP)",
        emoji: "💻",
        bullets: [
          { text: "Internet System for Tracking Over-Prescribing", emoji: "📊" },
          { text: "Mandatory PDMP check for ALL Schedule II-V prescriptions", emoji: "🔍" },
          { text: "One of the strictest PDMP requirements in the country", emoji: "⚖️" },
        ],
        keyTakeaway: "NY requires PDMP check for ALL controlled substances (C-II through C-V)!",
      },
      {
        title: "Emergency Contraception",
        emoji: "💊",
        bullets: [
          { text: "Pharmacists can dispense emergency contraception without Rx", emoji: "✅" },
          { text: "Under collaborative practice agreement", emoji: "🤝" },
        ],
        keyTakeaway: "NY pharmacists can provide Plan B without a prescription.",
      },
    ],
  },
  {
    id: "KY",
    state: "Kentucky",
    stateCode: "KY",
    topics: [
      {
        title: "Technician Registration",
        emoji: "📋",
        bullets: [
          { text: "Must register with the Kentucky Board of Pharmacy", emoji: "🏛️" },
          { text: "Requirements: application, background check, high school diploma or GED", emoji: "📝" },
          { text: "No mandatory national certification for registration, but PTCB/ExCPT strongly recommended by employers", emoji: "🎓" },
          { text: "Renewal required every 2 years; CE required if nationally certified", emoji: "📚" },
        ],
        keyTakeaway: "KY requires Board registration + background check. PTCB/ExCPT not required but expected by employers.",
      },
      {
        title: "Scope & Supervision",
        emoji: "👥",
        bullets: [
          { text: "Must work under direct supervision of a licensed pharmacist at all times", emoji: "👁️" },
          { text: "Cannot perform final verification on prescriptions", emoji: "🚫" },
          { text: "Can assist with data entry, counting, labeling, and inventory under supervision", emoji: "✅" },
          { text: "KY emphasizes pharmacist oversight more than many neighboring states", emoji: "⚖️" },
        ],
        keyTakeaway: "Direct pharmacist supervision required at all times — KY takes oversight seriously.",
      },
      {
        title: "Controlled Substance Rules",
        emoji: "🔒",
        bullets: [
          { text: "Follow stricter of federal/state rules on controlled substances", emoji: "⚖️" },
          { text: "Kentucky KASPER system (PDMP) must be checked before dispensing C-II to C-V", emoji: "💻" },
          { text: "Strict enforcement due to opioid crisis impact in the state", emoji: "🚨" },
        ],
        keyTakeaway: "Always check KASPER (KY PDMP). State hit hard by opioid crisis — strict enforcement.",
      },
      {
        title: "Key Regulations",
        emoji: "📜",
        bullets: [
          { text: "Pharmacies must maintain proper records for 2+ years", emoji: "📁" },
          { text: "Check KY Board of Pharmacy website regularly for rule updates", emoji: "🌐" },
          { text: "Naloxone available without Rx under standing order", emoji: "🆘" },
        ],
        keyTakeaway: "Always check the KY Board site for updates — rules evolve frequently.",
      },
    ],
  },
  {
    id: "IL",
    state: "Illinois",
    stateCode: "IL",
    topics: [
      {
        title: "Pharmacy Tech Registration",
        emoji: "📋",
        bullets: [
          { text: "Must register with the IL Dept. of Financial and Professional Regulation", emoji: "🏛️" },
          { text: "PTCB or ExCPT certification widely accepted and often employer-required", emoji: "🎓" },
          { text: "Technician trainees may work while pursuing certification", emoji: "📝" },
          { text: "Background check required for registration", emoji: "🔍" },
        ],
        keyTakeaway: "IL registers through DFPR. Certification isn't state-mandated but most employers require it.",
      },
      {
        title: "Supervision & Scope",
        emoji: "👥",
        bullets: [
          { text: "Must work under direct pharmacist supervision", emoji: "👁️" },
          { text: "Cannot counsel patients or perform final drug product verification", emoji: "🚫" },
          { text: "Can process prescriptions, manage inventory, and assist with compounding under supervision", emoji: "✅" },
        ],
        keyTakeaway: "Direct supervision required. Techs help process but pharmacist always does the final check.",
      },
      {
        title: "Illinois PMP (PDMP)",
        emoji: "💻",
        bullets: [
          { text: "Prescription Monitoring Program tracks C-II through C-V dispensing", emoji: "📊" },
          { text: "Mandatory check before dispensing opioids and benzodiazepines", emoji: "🔍" },
          { text: "Helps combat prescription drug abuse statewide", emoji: "🛡️" },
        ],
        keyTakeaway: "Must check IL PMP before dispensing opioids and benzos.",
      },
    ],
  },
  {
    id: "GA",
    state: "Georgia",
    stateCode: "GA",
    topics: [
      {
        title: "Pharmacy Tech Registration",
        emoji: "📋",
        bullets: [
          { text: "Must register with the Georgia Board of Pharmacy", emoji: "🏛️" },
          { text: "PTCB or ExCPT certification not state-mandated but strongly recommended", emoji: "🎓" },
          { text: "Background check and application required", emoji: "📝" },
          { text: "Registration renewed biennially", emoji: "🔄" },
        ],
        keyTakeaway: "GA requires Board registration. National cert recommended but not legally required.",
      },
      {
        title: "Supervision & Ratios",
        emoji: "👥",
        bullets: [
          { text: "Technicians must work under direct pharmacist supervision", emoji: "👁️" },
          { text: "Typical ratio of 3:1 or 4:1 tech-to-pharmacist depending on setting", emoji: "📊" },
          { text: "Cannot perform final verification or patient counseling", emoji: "🚫" },
        ],
        keyTakeaway: "Direct supervision required. GA ratio typically 3:1 to 4:1.",
      },
      {
        title: "Georgia PDMP",
        emoji: "💻",
        bullets: [
          { text: "Georgia Prescription Drug Monitoring Program tracks controlled substance dispensing", emoji: "📊" },
          { text: "Prescribers must check before issuing C-II prescriptions", emoji: "🔍" },
          { text: "Helps identify and prevent drug diversion", emoji: "🕵️" },
        ],
        keyTakeaway: "GA PDMP check required before dispensing Schedule II controlled substances.",
      },
    ],
  },
];

export const popularStates = ["Tennessee", "Kentucky", "Florida", "Texas", "California", "Illinois"];

export const allStates = [
  "Tennessee", "Kentucky", "California", "Texas", "Florida",
  "New York", "Illinois", "Georgia",
];
