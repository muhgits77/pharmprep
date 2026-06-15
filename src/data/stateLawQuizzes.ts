export interface StateLawQuestion {
  id: number;
  state: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const stateLawQuestions: StateLawQuestion[] = [
  // Tennessee
  { id: 5001, state: "Tennessee", question: "In Tennessee, within how many months must a pharmacy technician obtain PTCB or ExCPT certification after registration?", options: ["6 months", "12 months", "24 months", "No requirement"], correctIndex: 1, explanation: "TN requires PTCB or ExCPT certification within 12 months of initial registration." },
  { id: 5002, state: "Tennessee", question: "What is the maximum technician-to-pharmacist ratio in most Tennessee pharmacy settings?", options: ["2:1", "3:1", "4:1", "5:1"], correctIndex: 2, explanation: "Tennessee allows a maximum 4:1 tech-to-pharmacist ratio in most settings." },
  { id: 5003, state: "Tennessee", question: "In TN, how long is a Schedule II prescription valid from the date written?", options: ["7 days", "14 days", "30 days", "90 days"], correctIndex: 2, explanation: "Schedule II prescriptions are valid for 30 days from the date written in Tennessee." },
  { id: 5004, state: "Tennessee", question: "What is Tennessee's Prescription Drug Monitoring Program called?", options: ["E-FORCSE", "CURES", "CSMD", "I-STOP"], correctIndex: 2, explanation: "Tennessee uses the CSMD (Controlled Substance Monitoring Database) as its PDMP." },
  { id: 5005, state: "Tennessee", question: "How many hours of CE does a Tennessee pharmacy technician need every 2 years?", options: ["10 hours", "15 hours", "20 hours", "30 hours"], correctIndex: 2, explanation: "TN technicians need 20 hours of CE every 2 years (biennial renewal)." },
  { id: 5006, state: "Tennessee", question: "Can a pharmacy technician in Tennessee perform final verification on prescriptions?", options: ["Yes, always", "Yes, with supervision", "No, never", "Only for OTC drugs"], correctIndex: 2, explanation: "Final verification is always the pharmacist's duty in Tennessee — techs cannot perform it." },

  // Kentucky
  { id: 5101, state: "Kentucky", question: "Is PTCB or ExCPT certification mandatory for pharmacy technician registration in Kentucky?", options: ["Yes, required before registration", "Yes, within 6 months", "No, but strongly recommended", "Only for hospital techs"], correctIndex: 2, explanation: "KY does not mandate national certification for registration, but PTCB/ExCPT is strongly recommended by employers." },
  { id: 5102, state: "Kentucky", question: "What must Kentucky pharmacy technicians provide during registration?", options: ["Only an application form", "Application, background check, and HS diploma/GED", "PTCB certificate only", "Letter from a pharmacist"], correctIndex: 1, explanation: "KY requires an application, background check, and high school diploma or GED for technician registration." },
  { id: 5103, state: "Kentucky", question: "How often must Kentucky pharmacy technicians renew their registration?", options: ["Every year", "Every 2 years", "Every 3 years", "Every 5 years"], correctIndex: 1, explanation: "Kentucky requires registration renewal every 2 years." },
  { id: 5104, state: "Kentucky", question: "What is Kentucky's Prescription Drug Monitoring Program called?", options: ["PDMP", "KASPER", "CURES", "E-FORCSE"], correctIndex: 1, explanation: "Kentucky uses KASPER (Kentucky All Schedule Prescription Electronic Reporting) as its PDMP." },
  { id: 5105, state: "Kentucky", question: "Can Kentucky pharmacy technicians work without direct pharmacist supervision?", options: ["Yes, if certified", "Yes, for non-controlled drugs", "No, direct supervision required at all times", "Only in emergency situations"], correctIndex: 2, explanation: "KY requires direct pharmacist supervision at all times — no exceptions for standard practice." },
  { id: 5106, state: "Kentucky", question: "Is naloxone available without a prescription in Kentucky?", options: ["No, Rx only", "Yes, under standing order", "Only at hospitals", "Only for EMTs"], correctIndex: 1, explanation: "Naloxone is available without a prescription in KY under a statewide standing order." },

  // California
  { id: 5201, state: "California", question: "What does California require for pharmacy technicians that is stricter than most states?", options: ["Only registration", "Actual licensure", "Board exam only", "Residency program"], correctIndex: 1, explanation: "California requires actual licensure (not just registration), which is stricter than most states." },
  { id: 5202, state: "California", question: "What is the tech-to-pharmacist ratio for non-certified techs in California?", options: ["1:1", "2:1", "3:1", "4:1"], correctIndex: 0, explanation: "Non-certified techs in CA have a 1:1 ratio; certified techs can go 2:1." },
  { id: 5203, state: "California", question: "What is California's PDMP system called?", options: ["KASPER", "CURES", "E-FORCSE", "I-STOP"], correctIndex: 1, explanation: "California uses CURES (Controlled Substance Utilization Review and Evaluation System)." },
  { id: 5204, state: "California", question: "Which of these is available without a prescription in California?", options: ["Oxycodone", "Insulin and syringes", "Adderall", "Hydrocodone"], correctIndex: 1, explanation: "Insulin and syringes are available without a prescription in California." },

  // Texas
  { id: 5301, state: "Texas", question: "How long does Texas give technicians to become PTCB or ExCPT certified after starting as a trainee?", options: ["6 months", "1 year", "2 years", "No requirement"], correctIndex: 2, explanation: "Texas allows 2 years to obtain PTCB or ExCPT certification after initial trainee registration." },
  { id: 5302, state: "Texas", question: "What is the standard tech-to-pharmacist ratio in Texas?", options: ["2:1", "3:1", "4:1", "6:1"], correctIndex: 2, explanation: "Texas allows up to 4:1 ratio (5:1 if one tech is a trainee)." },
  { id: 5303, state: "Texas", question: "How many CE hours must Texas pharmacy technicians complete every 2 years?", options: ["10 hours", "15 hours", "20 hours", "30 hours"], correctIndex: 2, explanation: "TX requires 20 CE hours biennially, with at least 1 hour being law-related." },
  { id: 5304, state: "Texas", question: "What extra law does Texas have for non-controlled prescription drugs?", options: ["Pill Mill Act", "Dangerous Drug Act", "Safe Pharmacy Act", "Drug Freedom Act"], correctIndex: 1, explanation: "Texas has the Dangerous Drug Act which regulates non-controlled Rx drugs separately." },

  // Florida
  { id: 5401, state: "Florida", question: "Is PTCB certification state-mandated for pharmacy technicians in Florida?", options: ["Yes, before registration", "Yes, within 1 year", "No, but most employers require it", "Only for hospital settings"], correctIndex: 2, explanation: "FL doesn't mandate PTCB by law, but most employers require it for hiring." },
  { id: 5402, state: "Florida", question: "What is Florida's PDMP system called?", options: ["CURES", "E-FORCSE", "KASPER", "I-STOP"], correctIndex: 1, explanation: "Florida uses E-FORCSE (Electronic-Florida Online Reporting of Controlled Substances Evaluation)." },
  { id: 5403, state: "Florida", question: "Does Florida have a specific statutory tech-to-pharmacist ratio?", options: ["Yes, 3:1", "Yes, 4:1", "Yes, 5:1", "No specific ratio in statute"], correctIndex: 3, explanation: "Florida has no specific statutory ratio — the pharmacist must ensure adequate supervision." },
  { id: 5404, state: "Florida", question: "Why is Florida known for strict pain clinic regulations?", options: ["It has no regulations", "Due to pill mill epidemic", "Federal mandate only", "It banned all opioids"], correctIndex: 1, explanation: "FL cracked down hard after the pill mill epidemic with strict pain clinic oversight regulations." },

  // New York
  { id: 5501, state: "New York", question: "Where do New York pharmacy technicians register?", options: ["NY Board of Pharmacy", "NY State Education Department", "NY Health Department", "Federal DEA"], correctIndex: 1, explanation: "NY registers technicians through the State Education Department, not a separate pharmacy board." },
  { id: 5502, state: "New York", question: "What is unique about New York's PDMP (I-STOP)?", options: ["It only tracks C-II", "It requires check for ALL C-II through C-V", "It's voluntary", "It only applies to hospitals"], correctIndex: 1, explanation: "NY's I-STOP requires PDMP check for ALL controlled substances (C-II through C-V) — one of the strictest." },

  // Illinois
  { id: 5601, state: "Illinois", question: "Where do Illinois pharmacy technicians register?", options: ["IL Board of Pharmacy", "IL Dept. of Financial and Professional Regulation", "IL Health Authority", "Federal DEA"], correctIndex: 1, explanation: "Illinois registers technicians through the Department of Financial and Professional Regulation (DFPR)." },
  { id: 5602, state: "Illinois", question: "Is PTCB certification state-mandated in Illinois?", options: ["Yes, before working", "Yes, within 1 year", "No, but employer-required", "Only for C-II handling"], correctIndex: 2, explanation: "IL doesn't mandate certification by law, but most employers require PTCB or ExCPT." },

  // Georgia
  { id: 5701, state: "Georgia", question: "What is the typical tech-to-pharmacist ratio in Georgia?", options: ["2:1", "3:1 to 4:1", "5:1", "No limit"], correctIndex: 1, explanation: "Georgia typically allows a 3:1 to 4:1 tech-to-pharmacist ratio depending on the setting." },
  { id: 5702, state: "Georgia", question: "Is national certification required for pharmacy technician registration in Georgia?", options: ["Yes, PTCB only", "Yes, ExCPT only", "No, but strongly recommended", "Yes, both PTCB and ExCPT"], correctIndex: 2, explanation: "GA does not require national certification by law, but it is strongly recommended for employment." },
];

export function getQuestionsForState(state: string): StateLawQuestion[] {
  return stateLawQuestions.filter((q) => q.state === state).sort(() => Math.random() - 0.5);
}
