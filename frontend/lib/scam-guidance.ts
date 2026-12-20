import type { Indicator, RiskLevel, RiskPayload, TranscriptLine } from "./types";

export type SeverityTag = "CRITICAL" | "HIGH" | "MEDIUM";

export type GuidanceItem = {
  why: string;
  severity: SeverityTag;
  tactic: string;
  doSteps: string[];
  sayEnglish: string;
  sayHinglish: string;
};

export const INDICATOR_GUIDANCE: Record<string, GuidanceItem> = {
  credential_theft: {
    why: "Caller is attempting to steal one-time codes, passwords, PINs, or take over your device remotely.",
    severity: "CRITICAL",
    tactic: "Credential Hijack / Remote Takeover",
    doSteps: [
      "NEVER read aloud an OTP, PIN, CVV, or password.",
      "Do NOT install AnyDesk, TeamViewer, QuickSupport, or click unknown links.",
      "Lock your banking app and contact your bank via the official number on your card.",
    ],
    sayEnglish:
      "I will never share an OTP, PIN, or install any app over a phone call. I am disconnecting now and will verify directly with my bank.",
    sayHinglish:
      "Main phone par koi OTP, PIN ya password nahi bataunga aur koi app install nahi karunga. Main call cut karke bank se khud verify karunga.",
  },
  sensitive_info_request: {
    why: "Caller is harvesting identity or banking data that can be abused for KYC fraud or account takeover.",
    severity: "CRITICAL",
    tactic: "Identity & KYC Phishing",
    doSteps: [
      "Do NOT share Aadhaar, PAN, bank account, password, or screenshots.",
      "Refuse to send photos of ID documents over WhatsApp or email.",
      "Ask for a written reference ticket and hang up.",
    ],
    sayEnglish:
      "I do not provide Aadhaar, PAN, or banking details over incoming calls. Please send an official notice to my registered email.",
    sayHinglish:
      "Main incoming call par Aadhaar, PAN ya bank details nahi deta. Aap official email bhej dijiye, main khud verify kar lunga.",
  },
  financial_demand: {
    why: "Legitimate banks, recruiters, and government offices never demand instant UPI/fee transfers over a phone call.",
    severity: "HIGH",
    tactic: "Advance-Fee / Payment Coercion",
    doSteps: [
      "STOP — do NOT send money via UPI, GPay, PhonePe, Paytm, or NEFT.",
      "Never scan a QR code or enter your UPI PIN to 'receive' money or a refund.",
      "Independently verify any invoice through an official website.",
    ],
    sayEnglish:
      "I do not make payments or transfer fees over a phone call. Please email the official invoice so I can verify it independently.",
    sayHinglish:
      "Main phone call par koi payment ya fee transfer nahi karta. Official mail bhej do, verify karne ke baad hi dekha jayega.",
  },
  threat_or_loss: {
    why: "Scammers manufacture panic about arrest, FIRs, blocked accounts, or losing a job slot so you stop thinking critically.",
    severity: "HIGH",
    tactic: "Fear & Coercion ('Digital Arrest' / Loss Aversion)",
    doSteps: [
      "Take a deep breath — police and courts NEVER conduct 'digital arrests' or demand bail on calls.",
      "Disconnect immediately and call a trusted family member or 1930.",
      "Verify account status directly inside your official bank app.",
    ],
    sayEnglish:
      "If there is a genuine legal matter, send an official written notice. I am hanging up and will verify this with my local authority.",
    sayHinglish:
      "Agar koi asli legal matter hai toh official written notice bhejo. Main abhi call cut kar raha hoon aur khud verify karunga.",
  },
  impersonation: {
    why: "Caller claims authority (Bank, RBI, Police, CBI, HR, Customer Care) to gain instant trust and compliance.",
    severity: "HIGH",
    tactic: "Authority Impersonation",
    doSteps: [
      "Hang up — caller ID numbers can easily be spoofed.",
      "Redial using the official number from the bank's back of card or official .gov/.com website.",
      "Do NOT call back any phone number dictated by the caller.",
    ],
    sayEnglish:
      "To protect my security, I will hang up and call back using the official customer care number listed on your website.",
    sayHinglish:
      "Security ke liye main call cut karke website wale official number par khud callback karunga. Aap naam aur employee ID bata dijiye.",
  },
  urgency: {
    why: "Artificial countdowns ('now', 'last chance', 'abhi turant') prevent you from checking facts or consulting someone.",
    severity: "MEDIUM",
    tactic: "Time-Pressure Trap",
    doSteps: [
      "Deliberately slow down — real opportunities and banks do not expire in 2 minutes.",
      "Mute or put the caller on hold while you double-check with family or official support.",
    ],
    sayEnglish:
      "I do not make urgent decisions over the phone. I will take time to verify this and contact you later if needed.",
    sayHinglish:
      "Main phone par jaldi mein koi decision nahi leta. Mujhe verify karne ke liye time chahiye, zarurat hui toh main call karunga.",
  },
  manipulation: {
    why: "Caller tries to isolate you ('don't tell anyone', 'stay on the call') so nobody can warn you it's a scam.",
    severity: "HIGH",
    tactic: "Psychological Isolation",
    doSteps: [
      "Immediately involve someone you trust — put the call on speaker around family or a friend.",
      "Ignore demands to keep the call secret or stay on the line.",
    ],
    sayEnglish:
      "I never keep financial or legal calls secret. I am ending this call to speak with my family and verify officially.",
    sayHinglish:
      "Main kisi se chhupakar aise calls attend nahi karta. Main family se baat karke aur verify karke hi aage badhunga.",
  },
  recruitment_lure: {
    why: "Scammers promise quick jobs or confirmed interview slots, then ask for registration, training, or deposit fees.",
    severity: "MEDIUM",
    tactic: "Fake Job / Recruitment Bait",
    doSteps: [
      "Check the recruiter's email domain and verify the job ID on the company's official careers portal.",
      "Legitimate employers NEVER charge an interview or offer-letter fee.",
    ],
    sayEnglish:
      "Please share the official job ID from your company email domain. I do not pay any fee for interviews or hiring.",
    sayHinglish:
      "Aap apni company ke official email se job ID bhej dijiye. Interview ya selection ke liye main koi fee nahi deta.",
  },
  investment_bait: {
    why: "Guaranteed double/triple returns or zero-risk crypto/trading profits are classic hallmarks of Ponzi/investment scams.",
    severity: "MEDIUM",
    tactic: "Unrealistic Return Promise",
    doSteps: [
      "Never transfer funds to personal UPI IDs or Telegram 'trading groups'.",
      "Check if the advisor is SEBI-registered before investing anything.",
    ],
    sayEnglish:
      "I do not invest based on phone calls or guaranteed-return offers. Please do not contact me again.",
    sayHinglish:
      "Main phone par guaranteed return wale offers mein invest nahi karta. Kripya mujhe dobara call mat kijiye.",
  },
};

export const FALLBACK_GUIDANCE: GuidanceItem = {
  why: "Multiple conversational patterns resemble known social-engineering or phone fraud scripts.",
  severity: "MEDIUM",
  tactic: "Suspicious Pattern",
  doSteps: [
    "Stay calm and do not share personal, banking, or login information.",
    "Hang up and independently verify using an official phone number or website.",
  ],
  sayEnglish:
    "I cannot verify your identity over this call. I will disconnect and check through official channels.",
  sayHinglish:
    "Main is call par aapki identity verify nahi kar sakta. Main call cut karke official channel se check karunga.",
};

export function getGuidanceForIndicator(name: string): GuidanceItem {
  return INDICATOR_GUIDANCE[name] || FALLBACK_GUIDANCE;
}

export function getAggregatedDoSteps(indicators: Indicator[], level: RiskLevel): string[] {
  if (level === "GREEN" && indicators.length === 0) {
    return [
      "Keep your phone on loudspeaker near the mic so 6thSense can listen clearly.",
      "Never share OTP, PIN, CVV, passwords, or remote-access codes on any call.",
      "If anyone asks for money, secrecy, or urgent action, hang up and verify independently.",
    ];
  }
  const seen = new Set<string>();
  const ordered: string[] = [];
  const sorted = [...indicators].sort((a, b) => {
    const rank = (s: SeverityTag) => (s === "CRITICAL" ? 0 : s === "HIGH" ? 1 : 2);
    return rank(getGuidanceForIndicator(a.name).severity) - rank(getGuidanceForIndicator(b.name).severity);
  });
  for (const ind of sorted) {
    const g = getGuidanceForIndicator(ind.name);
    for (const step of g.doSteps) {
      if (!seen.has(step)) {
        seen.add(step);
        ordered.push(step);
      }
    }
  }
  if (ordered.length === 0) {
    return FALLBACK_GUIDANCE.doSteps;
  }
  return ordered.slice(0, 6);
}

export type SayScript = {
  id: string;
  tag: string;
  english: string;
  hinglish: string;
};

export function getSayScripts(indicators: Indicator[], level: RiskLevel): SayScript[] {
  if (level === "GREEN" && indicators.length === 0) {
    return [
      {
        id: "safe-verify",
        tag: "Polite Verification",
        english: "Before we continue, could you please share your full name, department, and an official email I can verify?",
        hinglish: "Aage badhne se pehle kya aap apna naam, department aur official email bata sakte hain taaki main verify kar sakoon?",
      },
      {
        id: "safe-callback",
        tag: "Safe Callback",
        english: "I'm a bit busy right now — I'll call back on the official customer care number listed on your website.",
        hinglish: "Main abhi busy hoon, main website wale official number par khud callback kar lunga.",
      },
    ];
  }

  const scripts: SayScript[] = [];
  const seen = new Set<string>();
  for (const ind of indicators) {
    const g = getGuidanceForIndicator(ind.name);
    if (!seen.has(g.tactic)) {
      seen.add(g.tactic);
      scripts.push({
        id: ind.name,
        tag: g.tactic,
        english: g.sayEnglish,
        hinglish: g.sayHinglish,
      });
    }
  }

  if (level === "RED") {
    scripts.unshift({
      id: "red-exit",
      tag: "Immediate Exit Line",
      english:
        "I have flagged this call as suspicious. I am NOT sharing any OTP, details, or money. I am ending this call now.",
      hinglish:
        "Mujhe yeh call suspicious lag rahi hai. Main koi OTP, detail ya paise nahi dunga. Main abhi call cut kar raha hoon.",
    });
  }

  return scripts.slice(0, 4);
}

/* ───────────────────────── Interactive Judge Demo Scenarios ───────────────────────── */

export type DemoStep = {
  delayMs: number;
  line: Omit<TranscriptLine, "id" | "updatedAt">;
  risk: RiskPayload;
};

export type DemoScenario = {
  id: string;
  title: string;
  badge: string;
  language: string;
  description: string;
  steps: DemoStep[];
};

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "safe-call",
    title: "Normal Safe Call",
    badge: "No Scam",
    language: "English",
    description: "Legitimate appointment confirmation call with zero fraud signals.",
    steps: [
      {
        delayMs: 600,
        line: {
          speaker: 0,
          start: 2,
          isFinal: true,
          text: "Hi, this is Maya calling from City Dental Clinic to confirm your checkup appointment tomorrow at 4 PM.",
          lineRisk: { flagged: false, level: "GREEN", score: 0 },
        },
        risk: {
          type: "risk",
          level: "GREEN",
          score: 0,
          label: "SAFE — No scam signals detected",
          reasons: [],
          indicators: [],
          recommended_action: "Conversation looks completely normal. Continue listening calmly.",
          highlight_spans: [],
          window_text: "",
        },
      },
      {
        delayMs: 2100,
        line: {
          speaker: 1,
          start: 7,
          isFinal: true,
          text: "Yes, thanks for the reminder! I will be there on time.",
          lineRisk: { flagged: false, level: "GREEN", score: 0 },
        },
        risk: {
          type: "risk",
          level: "GREEN",
          score: 0,
          label: "SAFE — No scam signals detected",
          reasons: [],
          indicators: [],
          recommended_action: "No financial requests, urgency, or credential asks detected.",
          highlight_spans: [],
          window_text: "",
        },
      },
      {
        delayMs: 2200,
        line: {
          speaker: 0,
          start: 12,
          isFinal: true,
          text: "Great! No deposit needed — just arrive 10 minutes early at the front desk. Have a wonderful day!",
          lineRisk: { flagged: false, level: "GREEN", score: 0 },
        },
        risk: {
          type: "risk",
          level: "GREEN",
          score: 0,
          label: "SAFE — No scam signals detected",
          reasons: [],
          indicators: [],
          recommended_action: "All clear! No suspicious indicators found during this call.",
          highlight_spans: [],
          window_text: "",
        },
      },
    ],
  },
  {
    id: "fake-hr",
    title: "Fake HR ₹499 Fee",
    badge: "Recruitment Scam",
    language: "Hinglish",
    description: "Classic recruiter lure demanding an urgent ₹499 slot booking fee via UPI.",
    steps: [
      {
        delayMs: 600,
        line: {
          speaker: 0,
          start: 2,
          isFinal: true,
          text: "Hello, main TechCorp HR team se bol raha hoon. Aapka job interview selection ho gaya hai, ₹48,000 salary work from home.",
          lineRisk: { flagged: false, level: "GREEN", score: 16 },
        },
        risk: {
          type: "risk",
          level: "GREEN",
          score: 16,
          label: "SAFE — Monitoring conversation",
          reasons: ["Recruitment keywords detected"],
          indicators: [
            { name: "recruitment_lure", label: "Recruitment lure", evidence: ["job", "interview", "selection"] },
          ],
          recommended_action: "Continue monitoring. Verify recruiter identity through the company's official portal.",
          highlight_spans: [],
          window_text: "",
        },
      },
      {
        delayMs: 2200,
        line: {
          speaker: 1,
          start: 7,
          isFinal: true,
          text: "Oh really? Which email should I expect the offer letter from?",
          lineRisk: { flagged: false, level: "GREEN", score: 18 },
        },
        risk: {
          type: "risk",
          level: "GREEN",
          score: 18,
          label: "SAFE — Monitoring conversation",
          reasons: ["Recruitment keywords detected"],
          indicators: [
            { name: "recruitment_lure", label: "Recruitment lure", evidence: ["offer letter", "interview"] },
          ],
          recommended_action: "Good question! Wait for an official corporate email domain.",
          highlight_spans: [],
          window_text: "",
        },
      },
      {
        delayMs: 2400,
        line: {
          speaker: 0,
          start: 12,
          isFinal: true,
          text: "Sir abhi turant ₹499 registration fee UPI bhejo, nahi toh interview slot kisi aur ko chala jayega. Last chance hai!",
          lineRisk: {
            flagged: true,
            display: "YELLOW",
            level: "AMBER",
            score: 52,
            message: "Advance fee + artificial urgency detected",
            indicators: ["Financial demand", "Artificial urgency"],
          },
        },
        risk: {
          type: "risk",
          level: "AMBER",
          score: 52,
          label: "CAUTION — Suspicious conversation signals",
          reasons: ["Financial demand", "Artificial urgency", "Recruitment lure"],
          indicators: [
            { name: "financial_demand", label: "Financial demand", evidence: ["₹499", "registration fee", "UPI", "bhejo"] },
            { name: "urgency", label: "Artificial urgency", evidence: ["abhi", "turant", "last chance"] },
            { name: "recruitment_lure", label: "Recruitment lure", evidence: ["interview slot"] },
          ],
          recommended_action: "Avoid making any payment. Independently verify the recruiter through the company's official website.",
          highlight_spans: [],
          window_text: "",
        },
      },
      {
        delayMs: 2700,
        line: {
          speaker: 0,
          start: 19,
          isFinal: true,
          text: "Trust me, kisi ko mat batana aur call mat kaatna. Bas OTP batao aur screenshot bhejo — 5 minutes mein offer confirm.",
          lineRisk: {
            flagged: true,
            display: "RED",
            level: "RED",
            score: 88,
            message: "HIGH RISK: OTP request + secrecy manipulation + payment demand",
            indicators: ["OTP / credential request", "Manipulative pressure"],
          },
        },
        risk: {
          type: "risk",
          level: "RED",
          score: 88,
          label: "HIGH RISK — Potential recruitment scam",
          reasons: ["OTP / credential request", "Financial demand", "Manipulative pressure", "Artificial urgency", "Recruitment lure"],
          indicators: [
            { name: "credential_theft", label: "OTP / credential request", evidence: ["OTP batao"] },
            { name: "financial_demand", label: "Financial demand", evidence: ["₹499", "registration fee", "UPI"] },
            { name: "manipulation", label: "Manipulative pressure", evidence: ["kisi ko mat batana", "call mat kaatna", "trust me"] },
            { name: "urgency", label: "Artificial urgency", evidence: ["abhi", "turant", "last chance"] },
            { name: "recruitment_lure", label: "Recruitment lure", evidence: ["interview slot", "offer letter"] },
          ],
          recommended_action: "Do NOT pay ₹499 or share OTP. Hang up immediately and verify the job listing directly on the company's official website.",
          highlight_spans: [],
          window_text: "",
        },
      },
    ],
  },
  {
    id: "bank-otp",
    title: "Bank KYC / OTP Fraud",
    badge: "Credential Theft",
    language: "EN / Hinglish",
    description: "Fake bank officer threatens account freeze to extract OTP and AnyDesk access.",
    steps: [
      {
        delayMs: 600,
        line: {
          speaker: 0,
          start: 1,
          isFinal: true,
          text: "Good morning, I am calling from your Bank KYC verification team regarding your debit card.",
          lineRisk: { flagged: false, level: "GREEN", score: 20 },
        },
        risk: {
          type: "risk",
          level: "GREEN",
          score: 20,
          label: "SAFE — Monitoring conversation",
          reasons: ["Authority claim noted"],
          indicators: [
            { name: "impersonation", label: "Impersonation / authority claim", evidence: ["bank", "verification team"] },
          ],
          recommended_action: "Continue monitoring. Never share card details or OTP over incoming calls.",
          highlight_spans: [],
          window_text: "",
        },
      },
      {
        delayMs: 2200,
        line: {
          speaker: 0,
          start: 8,
          isFinal: true,
          text: "Your account will be blocked and suspended within 10 minutes otherwise. We need urgent KYC details.",
          lineRisk: {
            flagged: true,
            display: "YELLOW",
            level: "AMBER",
            score: 48,
            message: "Threat of account block + urgency",
            indicators: ["Threat / opportunity loss", "Artificial urgency"],
          },
        },
        risk: {
          type: "risk",
          level: "AMBER",
          score: 48,
          label: "CAUTION — Suspicious conversation signals",
          reasons: ["Impersonation / authority claim", "Threat / opportunity loss", "Artificial urgency"],
          indicators: [
            { name: "threat_or_loss", label: "Threat / opportunity loss", evidence: ["account blocked", "suspended"] },
            { name: "urgency", label: "Artificial urgency", evidence: ["within 10 minutes", "urgent"] },
            { name: "impersonation", label: "Impersonation / authority claim", evidence: ["bank"] },
          ],
          recommended_action: "Do not panic. Hang up and check your account status inside your official bank app.",
          highlight_spans: [],
          window_text: "",
        },
      },
      {
        delayMs: 2600,
        line: {
          speaker: 0,
          start: 15,
          isFinal: true,
          text: "Please install AnyDesk for screen share and quickly read the 6-digit OTP and your PAN card number right now.",
          lineRisk: {
            flagged: true,
            display: "RED",
            level: "RED",
            score: 94,
            message: "CRITICAL: Remote-access app + OTP + PAN request",
            indicators: ["OTP / credential request", "Sensitive information request"],
          },
        },
        risk: {
          type: "risk",
          level: "RED",
          score: 94,
          label: "HIGH RISK — Potential credential/OTP fraud",
          reasons: ["OTP / credential request", "Sensitive information request", "Threat / opportunity loss", "Impersonation / authority claim"],
          indicators: [
            { name: "credential_theft", label: "OTP / credential request", evidence: ["AnyDesk", "screen share", "OTP"] },
            { name: "sensitive_info_request", label: "Sensitive information request", evidence: ["PAN card", "kyc details"] },
            { name: "threat_or_loss", label: "Threat / opportunity loss", evidence: ["blocked", "suspended"] },
            { name: "impersonation", label: "Impersonation / authority claim", evidence: ["Bank"] },
          ],
          recommended_action: "Do NOT install AnyDesk or share your OTP/PAN. Disconnect immediately and call the official number printed on the back of your bank card.",
          highlight_spans: [],
          window_text: "",
        },
      },
    ],
  },
  {
    id: "digital-arrest",
    title: "Fake Police Threat",
    badge: "Digital Arrest",
    language: "English",
    description: "Impersonator claims cyber-cell FIR and demands secrecy + immediate transfer.",
    steps: [
      {
        delayMs: 600,
        line: {
          speaker: 0,
          start: 2,
          isFinal: true,
          text: "This is Inspector Verma calling from the Cyber Cell Police department regarding a parcel linked to your Aadhaar.",
          lineRisk: {
            flagged: true,
            display: "YELLOW",
            level: "AMBER",
            score: 36,
            message: "Police impersonation + Aadhaar claim",
            indicators: ["Impersonation / authority claim"],
          },
        },
        risk: {
          type: "risk",
          level: "AMBER",
          score: 36,
          label: "CAUTION — Suspicious conversation signals",
          reasons: ["Impersonation / authority claim", "Sensitive information request"],
          indicators: [
            { name: "impersonation", label: "Impersonation / authority claim", evidence: ["Inspector", "Cyber Cell", "Police"] },
            { name: "sensitive_info_request", label: "Sensitive information request", evidence: ["Aadhaar"] },
          ],
          recommended_action: "Stay calm. Police never handle investigations or demand money over phone calls.",
          highlight_spans: [],
          window_text: "",
        },
      },
      {
        delayMs: 2500,
        line: {
          speaker: 0,
          start: 9,
          isFinal: true,
          text: "An FIR and arrest warrant will be issued immediately. Do not tell anyone and do not disconnect this call.",
          lineRisk: {
            flagged: true,
            display: "RED",
            level: "RED",
            score: 76,
            message: "Threat of arrest + forced isolation detected",
            indicators: ["Threat / opportunity loss", "Manipulative pressure"],
          },
        },
        risk: {
          type: "risk",
          level: "RED",
          score: 76,
          label: "HIGH RISK — Potential impersonation scam",
          reasons: ["Threat / opportunity loss", "Manipulative pressure", "Impersonation / authority claim", "Artificial urgency"],
          indicators: [
            { name: "threat_or_loss", label: "Threat / opportunity loss", evidence: ["FIR", "arrest"] },
            { name: "manipulation", label: "Manipulative pressure", evidence: ["do not tell anyone", "do not disconnect"] },
            { name: "impersonation", label: "Impersonation / authority claim", evidence: ["Cyber Cell", "Police"] },
            { name: "urgency", label: "Artificial urgency", evidence: ["immediately"] },
          ],
          recommended_action: "Do NOT stay isolated on this call. Hang up immediately and report the number to Cyber Crime Helpline 1930.",
          highlight_spans: [],
          window_text: "",
        },
      },
      {
        delayMs: 2500,
        line: {
          speaker: 0,
          start: 16,
          isFinal: true,
          text: "Transfer ₹25,000 security deposit to verify your bank account right now to stop legal action.",
          lineRisk: {
            flagged: true,
            display: "RED",
            level: "RED",
            score: 96,
            message: "CRITICAL: Extortion demand posing as police",
            indicators: ["Financial demand", "Threat / opportunity loss"],
          },
        },
        risk: {
          type: "risk",
          level: "RED",
          score: 96,
          label: "HIGH RISK — Potential impersonation scam",
          reasons: ["Financial demand", "Threat / opportunity loss", "Manipulative pressure", "Impersonation / authority claim"],
          indicators: [
            { name: "financial_demand", label: "Financial demand", evidence: ["transfer", "₹25,000", "security deposit"] },
            { name: "threat_or_loss", label: "Threat / opportunity loss", evidence: ["legal action", "FIR", "arrest"] },
            { name: "manipulation", label: "Manipulative pressure", evidence: ["do not tell anyone", "do not disconnect"] },
            { name: "impersonation", label: "Impersonation / authority claim", evidence: ["Cyber Cell", "Police"] },
          ],
          recommended_action: "100% SCAM PATTERN ('Digital Arrest'). End the call immediately, transfer NOTHING, and call 1930 or visit cybercrime.gov.in.",
          highlight_spans: [],
          window_text: "",
        },
      },
    ],
  },
];

export const SIGNAL_CATALOG = [
  { key: "credential_theft", label: "OTP / PIN / AnyDesk", ex: "\"otp batao · install AnyDesk\"", color: "from-red-500/20 to-rose-500/5 border-red-400/30 text-red-200" },
  { key: "financial_demand", label: "UPI / Advance Fee", ex: "\"₹499 abhi bhejo · deposit\"", color: "from-amber-500/20 to-orange-500/5 border-amber-400/30 text-amber-200" },
  { key: "threat_or_loss", label: "Arrest / Block Threat", ex: "\"account block · FIR case\"", color: "from-rose-500/20 to-red-500/5 border-rose-400/30 text-rose-200" },
  { key: "manipulation", label: "Secrecy & Isolation", ex: "\"kisi ko mat batana · stay on call\"", color: "from-purple-500/20 to-fuchsia-500/5 border-purple-400/30 text-purple-200" },
  { key: "impersonation", label: "Bank / Police / HR", ex: "\"RBI · Cyber Cell · Tech HR\"", color: "from-indigo-500/20 to-blue-500/5 border-indigo-400/30 text-indigo-200" },
  { key: "urgency", label: "Artificial Urgency", ex: "\"turant · last chance · right now\"", color: "from-orange-500/20 to-amber-500/5 border-orange-400/30 text-orange-200" },
  { key: "sensitive_info_request", label: "ID / KYC Phishing", ex: "\"Aadhaar · PAN · screenshot bhejo\"", color: "from-pink-500/20 to-rose-500/5 border-pink-400/30 text-pink-200" },
  { key: "recruitment_lure", label: "Job Offer Bait", ex: "\"interview slot · work from home\"", color: "from-cyan-500/20 to-sky-500/5 border-cyan-400/30 text-cyan-200" },
  { key: "investment_bait", label: "Guaranteed Returns", ex: "\"paisa double · crypto profit\"", color: "from-emerald-500/20 to-teal-500/5 border-emerald-400/30 text-emerald-200" },
];
