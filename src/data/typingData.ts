export type TypingExamCategory =
  | "SSC CGL/CHSL"
  | "Railway NTPC"
  | "MP Police / UP Police"
  | "MP ASI (ESB)"
  | "CPCT"
  | "High Court"
  | "State Exams";

export const TYPING_EXAM_CATEGORIES: TypingExamCategory[] = [
  "SSC CGL/CHSL",
  "Railway NTPC",
  "MP Police / UP Police",
  "MP ASI (ESB)",
  "CPCT",
  "High Court",
  "State Exams",
];

export interface TypingPassage {
  id: string;
  category: TypingExamCategory;
  language: "en" | "hi";
  title: string;
  targetWpm: number;
  isFreeDemo: boolean;
  text: string;
}

export interface TypingPlanDTO {
  id: string;
  title: string;
  durationDays: number;
  price: number;
  originalPrice: number;
  discountBadge?: string;
  isActive: boolean;
  isPopular: boolean;
  features: string[];
  sortOrder: number;
}

export interface CouponDTO {
  id: string;
  code: string;
  discountPercent: number;
  validUntil: string;
  isActive: boolean;
  requireCouponBeforeCheckout: boolean;
}

export const DEFAULT_PLAN_FEATURES = [
  "All government exam patterns",
  "TCS & NTA based interface",
  "Department specific tests",
  "Unlimited test attempts",
  "99% same as actual exams",
];

export const DEFAULT_TYPING_PLANS: TypingPlanDTO[] = [
  {
    id: "plan-7d",
    title: "7 Days (Starter)",
    durationDays: 7,
    price: 49,
    originalPrice: 99,
    discountBadge: "",
    isActive: false,
    isPopular: false,
    features: DEFAULT_PLAN_FEATURES,
    sortOrder: 1,
  },
  {
    id: "plan-30d",
    title: "30 Days (Monthly)",
    durationDays: 30,
    price: 149,
    originalPrice: 299,
    discountBadge: "MOST POPULAR",
    isActive: true,
    isPopular: true,
    features: DEFAULT_PLAN_FEATURES,
    sortOrder: 2,
  },
  {
    id: "plan-90d",
    title: "90 Days (Quarterly)",
    durationDays: 90,
    price: 399,
    originalPrice: 799,
    discountBadge: "",
    isActive: false,
    isPopular: false,
    features: DEFAULT_PLAN_FEATURES,
    sortOrder: 3,
  },
  {
    id: "plan-180d",
    title: "180 Days (Half-Yearly)",
    durationDays: 180,
    price: 649,
    originalPrice: 1299,
    discountBadge: "",
    isActive: false,
    isPopular: false,
    features: DEFAULT_PLAN_FEATURES,
    sortOrder: 4,
  },
  {
    id: "plan-365d",
    title: "365 Days (Yearly)",
    durationDays: 365,
    price: 999,
    originalPrice: 1999,
    discountBadge: "BEST VALUE",
    isActive: true,
    isPopular: false,
    features: DEFAULT_PLAN_FEATURES,
    sortOrder: 5,
  },
];

export const DEFAULT_COUPON: CouponDTO = {
  id: "coupon-ics2026",
  code: "ICS2026",
  discountPercent: 20,
  validUntil: new Date(new Date().setHours(23, 59, 59, 999)).toISOString(),
  isActive: true,
  requireCouponBeforeCheckout: false,
};

export const TYPING_PASSAGES: TypingPassage[] = [
  {
    id: "tp-ssc-en-1",
    category: "SSC CGL/CHSL",
    language: "en",
    title: "SSC CGL DEST — Constitutional Governance (Free Demo)",
    targetWpm: 35,
    isFreeDemo: true,
    text: "The Constitution of India establishes a sovereign, socialist, secular, and democratic republic committed to securing justice, liberty, equality, and fraternity for all citizens. Public administration depends on transparent procedures, accurate record keeping, and timely decision making across central and state departments.",
  },
  {
    id: "tp-cpct-hi-1",
    category: "CPCT",
    language: "hi",
    title: "CPCT / MP Police — हिंदी दक्षता अभ्यास (Free Demo)",
    targetWpm: 30,
    isFreeDemo: true,
    text: "सफलता निरंतर अभ्यास और अनुशासन से मिलती है। सरकारी परीक्षाओं की टाइपिंग परीक्षा में गति के साथ सटीकता सबसे महत्वपूर्ण होती है। प्रतिदिन शुद्ध हिंदी शब्दों का अभ्यास करने से आत्मविश्वास बढ़ता है और त्रुटियां कम होती हैं।",
  },
  {
    id: "tp-rrb-en-1",
    category: "Railway NTPC",
    language: "en",
    title: "Railway NTPC — Dedicated Freight & Rail Modernization",
    targetWpm: 30,
    isFreeDemo: false,
    text: "Indian Railways operates one of the largest rail networks in the world, connecting major cities, industrial corridors, and rural stations across the nation. Electrification of broad gauge routes, digital signaling, and modern Vande Bharat trains have significantly improved passenger safety and punctuality.",
  },
  {
    id: "tp-mp-asi-esb-hi-1",
    category: "MP ASI (ESB)",
    language: "hi",
    title: "MP ASI (ESB) — Paragraph 1: कार्यालयीन हिंदी दक्षता (Free Demo)",
    targetWpm: 30,
    isFreeDemo: true,
    text: "मध्य प्रदेश कर्मचारी चयन मंडल द्वारा आयोजित सहायक उप निरीक्षक (MP ASI) एवं सूबेदार स्टेनोग्राफर भर्ती परीक्षा में हिंदी टाइपिंग दक्षता का विशेष महत्व है। इस परीक्षा में अभ्यर्थियों को दो अलग-अलग गद्यांशों की शुद्ध एवं सटीक टाइपिंग निर्धारित समय सीमा के भीतर पूर्ण करनी होती है। कार्यालयीन पत्र व्यवहार, शासन के परिपत्र, आदेश तथा जनसेवा से जुड़े अभिलेखों के संधारण में त्रुटिरहित हिंदी लेखन आवश्यक माना जाता है। टाइपिंग करते समय शब्दों के बीच उचित रिक्त स्थान, मात्राओं की शुद्धता और वाक्य क्रम का विशेष ध्यान रखना चाहिए।",
  },
  {
    id: "tp-mp-asi-esb-hi-2",
    category: "MP ASI (ESB)",
    language: "hi",
    title: "MP ASI (ESB) — Paragraph 2: पुलिस प्रशासन एवं डिजिटल अभिलेख",
    targetWpm: 30,
    isFreeDemo: true,
    text: "पुलिस प्रशासन में डिजिटल अभिलेख प्रणाली और ई-गवर्नेंस के विस्तार से कार्यप्रणाली अधिक पारदर्शी और त्वरित हुई है। प्रत्येक जिले के कार्यालय में प्रतिदिन प्राप्त होने वाले आवेदनों, जांच प्रतिवेदनों और सूचनाओं को समय पर संकलित करना कर्मचारी की प्रमुख जिम्मेदारी होती है। निरंतर अभ्यास और एकाग्रता से अभ्यर्थी न केवल अपनी गति बढ़ा सकते हैं बल्कि पूर्ण और आधी त्रुटियों को न्यूनतम रखकर उत्तीर्ण अंक प्राप्त कर सकते हैं।",
  },
  {
    id: "tp-police-hi-1",
    category: "MP Police / UP Police",
    language: "hi",
    title: "MP Police / UP Police — प्रशासनिक एवं सामान्य ज्ञान",
    targetWpm: 30,
    isFreeDemo: false,
    text: "भारत का संविधान प्रत्येक नागरिक को समानता, स्वतंत्रता और न्याय का अधिकार प्रदान करता है। कानून व्यवस्था बनाए रखने और जनसेवा के कर्तव्यों का पालन करने के लिए अनुशासन, ईमानदारी और त्वरित कार्यक्षमता अत्यंत आवश्यक है।",
  },
  {
    id: "tp-hc-en-1",
    category: "High Court",
    language: "en",
    title: "High Court Assistant — Judicial Drafting Passage",
    targetWpm: 40,
    isFreeDemo: false,
    text: "In exercise of the powers conferred under Article 225 of the Constitution of India, the High Court directs that all subordinate registries shall maintain digital cause lists and certified copy registers in strict compliance with the prescribed procedural timelines.",
  },
  {
    id: "tp-state-hi-1",
    category: "State Exams",
    language: "hi",
    title: "State Exams — डिजिटल इंडिया एवं ई-गवर्नेंस",
    targetWpm: 30,
    isFreeDemo: false,
    text: "डिजिटल इंडिया अभियान के अंतर्गत ग्रामीण और शहरी क्षेत्रों में ऑनलाइन सेवाएं तेजी से उपलब्ध कराई जा रही हैं। ई-गवर्नेंस प्रणाली से पारदर्शिता बढ़ी है और नागरिकों को प्रमाण पत्र तथा छात्रवृत्ति जैसी सुविधाएं सरलता से प्राप्त हो रही हैं।",
  },
];
