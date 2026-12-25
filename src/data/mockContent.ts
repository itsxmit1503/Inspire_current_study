/**
 * Inspire Current Study — Structured Preview Data
 * ---------------------------------------------------------------------------
 * Architecture Note (Production Phase):
 * Every exported array/type below maps 1-to-1 to a future MongoDB collection
 * and Next.js App Router API route / Server Component query:
 *   - CURRENT_AFFAIRS  -> /api/articles   (MongoDB: `articles` collection)
 *   - MONTHLY_PDFS     -> /api/pdfs       (MongoDB: `monthly_pdfs` + S3/R2)
 *   - EBOOKS           -> /api/ebooks     (MongoDB: `ebooks` + S3/R2)
 *   - VIDEO_CLASSES    -> /api/videos     (MongoDB: `videos` + YouTube IDs)
 *   - DAILY_QUIZ       -> /api/quiz/daily (MongoDB: `quizzes`)
 *   - EXAM_CALENDAR    -> /api/exams      (MongoDB: `exam_calendar`)
 * ---------------------------------------------------------------------------
 */

export type Language = "hi" | "en";

export type NewsCategory =
  | "All"
  | "National"
  | "Economy"
  | "MP Special"
  | "Science"
  | "Sports"
  | "International";

export interface CurrentAffairArticle {
  id: string;
  slug: string;
  category: Exclude<NewsCategory, "All">;
  dateLabelHi: string;
  dateLabelEn: string;
  readingTimeMin: number;
  headlineHi: string;
  headlineEn: string;
  summaryHi: string;
  summaryEn: string;
  bulletPointsHi: string[];
  bulletPointsEn: string[];
  examKeyPointHi: string;
  examKeyPointEn: string;
  relevantExams: string[];
  imageUrl?: string;
  source?: string;
  isTopBriefing?: boolean;
  briefingOrder?: number;
  createdAt?: string;
}

export type CommunityPostCategory =
  | "Inspiration"
  | "Akashvani"
  | "Exam Alert"
  | "Current Affairs";

export interface CommunityPostItem {
  id: string;
  category: CommunityPostCategory;
  captionHi: string;
  captionEn: string;
  images: string[];
  status: "Published" | "Scheduled" | "Archived";
  reactions: number;
  createdAt: string;
}

export interface TickerItemData {
  id: string;
  text: string;
  link: string;
  enabled: boolean;
}

export interface SectionVisibilityData {
  news: boolean;
  community: boolean;
  monthly: boolean;
  ebooks: boolean;
  videos: boolean;
  quiz: boolean;
  typingSpotlight: boolean;
  testSeries?: boolean;
  exams: boolean;
}

export interface SiteSettingsData {
  email: string;
  telegramUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  whatsappChannelUrl: string;
  upiId?: string;
  upiQrUrl?: string;
  tickerHeadlines: string[];
  tickerItems?: TickerItemData[];
  bottomDisclaimerEnabled?: boolean;
  bottomDisclaimerEn?: string;
  bottomDisclaimerHi?: string;
  sectionVisibility?: SectionVisibilityData;
}

export interface MonthlyPdfIssue {
  id: string;
  slug?: string;
  monthEn: string;
  monthHi: string;
  year: string;
  issueNumber: string;
  languageTag: string;
  pages: number;
  fileSize: string;
  isPaid?: boolean;
  priceInr?: number;
  pdfUrl?: string;
  coverImageUrl?: string;
  previewImages?: string[];
  unlocked?: boolean;
  topics: string[];
  topicsHi: string[];
}

export interface EbookItem {
  id: string;
  slug?: string;
  subjectTag: string;
  titleHi: string;
  titleEn: string;
  subtitle: string;
  pages: number;
  formatLabel: string;
  isPaid: boolean;
  priceInr: number;
  pdfUrl?: string;
  coverImageUrl?: string;
  previewImages?: string[];
  unlocked?: boolean;
  accentTone: "sky" | "indigo" | "amber" | "emerald";
  iconKey: "globe" | "landmark" | "map-pin" | "calculator";
}

export interface VideoChapter {
  time: string;
  labelHi: string;
  labelEn: string;
}

export interface VideoClassItem {
  id: string;
  slug?: string;
  youtubeId: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  titleHi: string;
  titleEn: string;
  tag: string;
  language: string;
  duration: string;
  publishedLabel: string;
  instructor: string;
  descriptionHi: string;
  descriptionEn: string;
  chapters: VideoChapter[];
}

export interface QuizQuestion {
  id: string;
  topicTag: string;
  quizDate?: string;
  questionHi: string;
  questionEn: string;
  options: {
    hi: string;
    en: string;
  }[];
  correctIndex: number;
  explanationHi: string;
  explanationEn: string;
}

export type QualificationLevel =
  | "8th Pass"
  | "10th Pass"
  | "12th Pass"
  | "ITI Pass"
  | "Graduate";

export const QUALIFICATION_OPTIONS: {
  id: QualificationLevel;
  labelHi: string;
  labelEn: string;
}[] = [
  { id: "8th Pass", labelHi: "8th पास", labelEn: "8th Pass" },
  { id: "10th Pass", labelHi: "10th पास", labelEn: "10th Pass" },
  { id: "12th Pass", labelHi: "12th पास", labelEn: "12th Pass" },
  { id: "ITI Pass", labelHi: "ITI पास", labelEn: "ITI Pass" },
  { id: "Graduate", labelHi: "ग्रेजुएट", labelEn: "Graduate" },
];

export type ExamAlertType =
  | "Latest Job"
  | "Admit Card"
  | "Result"
  | "Answer Key"
  | "Syllabus";

export interface ExamCalendarEntry {
  id: string;
  slug?: string;
  examName: string;
  conductingBody: string;
  alertType?: ExamAlertType;
  status: "Open" | "Notification Soon" | "Upcoming" | "Closed";
  statusHi: string;
  expectedDate: string;
  categoryTag: string;
  qualifications: QualificationLevel[];
  startDate?: string;
  lastDateToApply?: string;
  feeLastDate?: string;
  correctionDate?: string;
  examDate?: string;
  admitCardDate?: string;
  resultDate?: string;
  feeGenObcEws?: string;
  feeScStFemale?: string;
  paymentMode?: string;
  totalPosts?: string;
  ageLimit?: string;
  eligibilityNote?: string;
  documentsRequired?: string[];
  applyOnlineUrl?: string;
  notificationPdfUrl?: string;
  syllabusPdfUrl?: string;
  officialWebsiteUrl?: string;
  admitCardUrl?: string;
  resultUrl?: string;
}

export const TICKER_ALERTS = [
  {
    id: "t1",
    textHi: "MPPSC Prelims 2026: Exam Calendar Updated",
    textEn: "MPPSC Prelims 2026: Exam Calendar Updated",
  },
  {
    id: "t2",
    textHi: "SSC CGL Tier 1: Monthly Revision PDF Now Available",
    textEn: "SSC CGL Tier 1: Monthly Revision PDF Now Available",
  },
  {
    id: "t3",
    textHi: "Daily Current Affairs — 20 दिसंबर 2026 Edition Live",
    textEn: "Daily Current Affairs — 20 December 2026 Edition Live",
  },
  {
    id: "t4",
    textHi: "MP Police Constable: New Exam Pattern & GK Notes Added",
    textEn: "MP Police Constable: New Exam Pattern & GK Notes Added",
  },
];

export const NEWS_CATEGORIES: NewsCategory[] = [
  "All",
  "National",
  "Economy",
  "MP Special",
  "Science",
  "Sports",
  "International",
];

export const CURRENT_AFFAIRS: CurrentAffairArticle[] = [
  {
    id: "ca-01",
    slug: "central-higher-education-scholarship-scheme",
    category: "National",
    dateLabelHi: "आज · 20 दिसं",
    dateLabelEn: "Today · Dec 20",
    readingTimeMin: 3,
    headlineHi: "केंद्र सरकार ने नई उच्च शिक्षा छात्रवृत्ति योजना की घोषणा की",
    headlineEn: "Central Government Announces New Higher Education Scholarship Scheme",
    summaryHi:
      "उच्च शिक्षा में मेधावी और आर्थिक रूप से कमजोर वर्ग के छात्रों को सीधा वित्तीय सहयोग देने के लिए 'पीएम-विद्यालक्ष्मी उन्नत छात्रवृत्ति' का विस्तार किया गया है।",
    summaryEn:
      "To provide direct financial assistance to meritorious and economically weaker students in higher education, the Centre has expanded the PM-Vidyalaxmi Scholarship framework.",
    bulletPointsHi: [
      "योजना का नाम: पीएम-विद्यालक्ष्मी उन्नत छात्रवृत्ति (शिक्षा मंत्रालय के अंतर्गत)।",
      "लक्ष्य समूह: ₹8 लाख से कम वार्षिक पारिवारिक आय वाले स्नातक एवं स्नातकोत्तर छात्र।",
      "बजट व लाभ: ₹3,600 करोड़ का प्रावधान; ट्यूशन फीस और डिजिटल अध्ययन सामग्री पर सीधी DBT सहायता।",
      "पात्रता: NIRF रैंकिंग के शीर्ष 860 उच्च शिक्षण संस्थानों में प्रवेश लेने वाले विद्यार्थी।",
    ],
    bulletPointsEn: [
      "Scheme Name: PM-Vidyalaxmi Unnat Scholarship under the Ministry of Education.",
      "Target Group: Undergraduate and postgraduate students with annual family income below ₹8 lakh.",
      "Outlay & Benefit: ₹3,600 crore allocation offering direct DBT support for tuition and digital learning tools.",
      "Eligibility: Students admitted across top 860 NIRF-ranked higher education institutions.",
    ],
    examKeyPointHi:
      "SSC व MPPSC के लिए याद रखें: यह योजना शिक्षा मंत्रालय द्वारा संचालित है और इसमें 100% DBT (Direct Benefit Transfer) प्रणाली लागू होगी।",
    examKeyPointEn:
      "Exam Key Point: Operated by the Ministry of Education with 100% Direct Benefit Transfer (DBT) linked to NIRF-ranked institutions.",
    relevantExams: ["SSC CGL", "MPPSC Prelims", "Railway NTPC"],
    source: "PIB",
    isTopBriefing: true,
    briefingOrder: 1,
  },
  {
    id: "ca-02",
    slug: "rbi-monetary-policy-review-repo-rate",
    category: "Economy",
    dateLabelHi: "आज · 20 दिसं",
    dateLabelEn: "Today · Dec 20",
    readingTimeMin: 2,
    headlineHi: "RBI मौद्रिक नीति समीक्षा: रेपो रेट और महंगाई के मुख्य बिंदु",
    headlineEn: "RBI Monetary Policy Review: Repo Rate & Inflation Outlook Highlights",
    summaryHi:
      "भारतीय रिज़र्व बैंक की मौद्रिक नीति समिति (MPC) ने मुद्रास्फीति को 4% के लक्ष्य के भीतर रखते हुए विकास दर को गति देने का संतुलित रुख अपनाया है।",
    summaryEn:
      "The RBI's Monetary Policy Committee (MPC) maintained a calibrated stance, balancing GDP growth momentum while keeping CPI inflation anchored near the 4% target.",
    bulletPointsHi: [
      "रेपो रेट (Repo Rate): वह दर जिस पर RBI वाणिज्यिक बैंकों को अल्पकालिक ऋण देता है — 6.50% पर स्थिर।",
      "CPI मुद्रास्फीति अनुमान: वित्त वर्ष के लिए खुदरा महंगाई दर 4.5% के आसपास रहने का अनुमान।",
      "UPI लाइट वॉलेट सीमा: डिजिटल भुगतान को बढ़ावा देने के लिए प्रति लेनदेन सीमा में बढ़ोतरी।",
    ],
    bulletPointsEn: [
      "Repo Rate: The rate at which RBI lends short-term funds to commercial banks — held steady at 6.50%.",
      "CPI Inflation Projection: Retail inflation projected around 4.5% for the current fiscal.",
      "UPI Lite Limit: Enhanced per-transaction cap to accelerate offline-friendly small-value digital payments.",
    ],
    examKeyPointHi:
      "Banking & SSC प्रश्न: मौद्रिक नीति समिति (MPC) में कुल 6 सदस्य होते हैं (3 RBI से + 3 केंद्र सरकार द्वारा नामित) और इसकी अध्यक्षता RBI गवर्नर करते हैं।",
    examKeyPointEn:
      "Exam Key Point: The Monetary Policy Committee (MPC) has 6 members (3 RBI + 3 Govt nominees) and is chaired by the RBI Governor.",
    relevantExams: ["SSC CGL", "Railway NTPC", "MPPSC Prelims"],
    source: "RBI Press Release",
    isTopBriefing: true,
    briefingOrder: 2,
  },
  {
    id: "ca-03",
    slug: "mp-new-recruitment-process-exam-pattern-update",
    category: "MP Special",
    dateLabelHi: "2 दिन पहले",
    dateLabelEn: "2 days ago",
    readingTimeMin: 3,
    headlineHi: "मध्य प्रदेश में नई भर्ती प्रक्रिया और परीक्षा पैटर्न अपडेट",
    headlineEn: "Madhya Pradesh Announces Updated Recruitment Process & Exam Pattern",
    summaryHi:
      "मध्य प्रदेश कर्मचारी चयन मंडल (MPESB) और MPPSC ने राज्य स्तरीय भर्तियों में पारदर्शिता व तेज़ परिणाम के लिए नॉर्मलाइज़ेशन और डिजिटल वेरिफिकेशन नियम अपडेट किए हैं।",
    summaryEn:
      "MPESB and MPPSC have revised normalization and digital document verification norms to ensure faster, transparent state-level recruitments.",
    bulletPointsHi: [
      "पात्रता हाइलाइट्स: MP Police Constable एवं ग्रुप-2 सब-ग्रुप-4 के लिए आयु सीमा गणना 1 जनवरी के आधार पर।",
      "दस्तावेज़ सत्यापन: DigiLocker और आधार e-KYC के माध्यम से तेज़ वेरिफिकेशन प्रक्रिया।",
      "राज्य GK वेटेज: प्रारंभिक परीक्षा में मध्य प्रदेश के भूगोल, जनजातीय संस्कृति व योजनाओं पर विशेष फोकस।",
    ],
    bulletPointsEn: [
      "Eligibility Highlights: Age cut-off standardized to January 1 for MP Police Constable and Group-2 Sub-Group-4 drives.",
      "Digital Verification: Faster document verification integrated with DigiLocker and Aadhaar e-KYC.",
      "State GK Weightage: Increased focus on MP geography, tribal heritage, and state welfare schemes.",
    ],
    examKeyPointHi:
      "MP Special GK: मध्य प्रदेश में कुल 55 जिले और 10 संभाग हैं — नवीनतम प्रशासनिक इकाइयों से जुड़े प्रश्न MPPSC व MP Police में अक्सर पूछे जाते हैं।",
    examKeyPointEn:
      "Exam Key Point: Madhya Pradesh comprises 55 districts across 10 divisions—administrative updates are high-yield for MPPSC & MP Police.",
    relevantExams: ["MPPSC Prelims", "MP Police Constable"],
    source: "MPInfo",
    isTopBriefing: true,
    briefingOrder: 3,
  },
  {
    id: "ca-04",
    slug: "indian-team-historic-series-win",
    category: "Sports",
    dateLabelHi: "कल · 19 दिसं",
    dateLabelEn: "Yesterday · Dec 19",
    readingTimeMin: 2,
    headlineHi: "भारतीय टीम की बड़ी जीत, निर्णायक मुकाबले में सीरीज़ पर कब्ज़ा",
    headlineEn: "Indian Team Clinches Decisive Series Victory with Dominant Display",
    summaryHi:
      "मेजबान टीम के खिलाफ अंतिम मुकाबले में भारतीय गेंदबाज़ों और शीर्ष क्रम के शानदार प्रदर्शन से भारत ने 3-1 से सीरीज़ अपने नाम की।",
    summaryEn:
      "Powered by disciplined pace bowling and top-order batting, India sealed a 3-1 series victory in the final clash.",
    bulletPointsHi: [
      "प्लेयर ऑफ द मैच: निर्णायक मुकाबले में 88* रन और 2 विकेट के लिए ऑलराउंड प्रदर्शन।",
      "आयोजन स्थल (Venue): नरेंद्र मोदी स्टेडियम, अहमदाबाद (विश्व का सबसे बड़ा क्रिकेट स्टेडियम)।",
      "सीरीज़ रिकॉर्ड: लगातार 12वीं घरेलू द्विपक्षीय सीरीज़ जीत का नया कीर्तिमान।",
    ],
    bulletPointsEn: [
      "Player of the Match: Match-winning all-round performance with 88* runs and 2 crucial wickets.",
      "Venue: Narendra Modi Stadium, Ahmedabad (world's largest cricket stadium by seating capacity).",
      "Series Record: India's 12th consecutive bilateral home series win across formats.",
    ],
    examKeyPointHi:
      "Sports Current Affairs: किसी भी सीरीज़ से परीक्षा में 'Venue', 'Player of the Series' और 'कप्तान' का नाम मुख्य रूप से पूछा जाता है।",
    examKeyPointEn:
      "Exam Key Point: Competitive exams frequently test Match Venue, Player of the Series, and milestone records from major bilateral series.",
    relevantExams: ["SSC CGL", "Railway NTPC", "MP Police Constable"],
    source: "DD Sports",
  },
  {
    id: "ca-05",
    slug: "india-bilateral-defence-trade-energy-pact",
    category: "International",
    dateLabelHi: "कल · 19 दिसं",
    dateLabelEn: "Yesterday · Dec 19",
    readingTimeMin: 3,
    headlineHi: "भारत और मित्र देश के बीच रक्षा, व्यापार व हरित ऊर्जा पर नया द्विपक्षीय समझौता",
    headlineEn: "India Signs Strategic Bilateral Pact on Defence, Trade & Clean Energy",
    summaryHi:
      "नई दिल्ली में आयोजित शिखर वार्ता के दौरान दोनों देशों ने हिंद-प्रशांत सुरक्षा, डिजिटल पब्लिक इंफ्रास्ट्रक्चर (UPI) और ग्रीन हाइड्रोजन सहयोग पर हस्ताक्षर किए।",
    summaryEn:
      "During bilateral summit talks in New Delhi, both nations signed MoUs spanning Indo-Pacific maritime security, UPI interoperability, and green hydrogen.",
    bulletPointsHi: [
      "रक्षा स्तंभ: संयुक्त सैन्य अभ्यास और स्वदेशी रक्षा उपकरणों के सह-उत्पादन पर सहमति।",
      "व्यापार व UPI: सीमा पार त्वरित भुगतान के लिए भारतीय UPI प्रणाली के एकीकरण पर करार।",
      "ऊर्जा सहयोग: 2030 तक 500 GW नवीकरणीय ऊर्जा लक्ष्य के तहत सौर व ग्रीन हाइड्रोजन निवेश।",
    ],
    bulletPointsEn: [
      "Defence Pillar: Agreement on joint maritime exercises and co-production of defence hardware.",
      "Trade & UPI: Framework for cross-border instant settlement using India's UPI rail.",
      "Energy Cooperation: Joint investments in solar and green hydrogen aligned with India's 500 GW 2030 target.",
    ],
    examKeyPointHi:
      "International Relations: भारत का लक्ष्य 2030 तक 500 GW गैर-जीवाश्म ईंधन ऊर्जा क्षमता और 2070 तक 'नेट ज़ीरो' उत्सर्जन प्राप्त करना है।",
    examKeyPointEn:
      "Exam Key Point: India targets 500 GW non-fossil energy capacity by 2030 and Net Zero emissions by 2070.",
    relevantExams: ["MPPSC Prelims", "SSC CGL"],
    source: "MEA / PIB",
  },
  {
    id: "ca-06",
    slug: "isro-new-mission-successful-launch",
    category: "Science",
    dateLabelHi: "2 दिन पहले",
    dateLabelEn: "2 days ago",
    readingTimeMin: 2,
    headlineHi: "ISRO का नया पृथ्वी अवलोकन मिशन सफलतापूर्वक कक्षा में स्थापित",
    headlineEn: "ISRO Successfully Places New Earth Observation Mission into Orbit",
    summaryHi:
      "श्रीहरिकोटा के सतीश धवन अंतरिक्ष केंद्र से ISRO ने उन्नत रडार इमेजिंग उपग्रह को सफलतापूर्वक प्रक्षेपित कर कृषि व आपदा प्रबंधन क्षमता को मजबूत किया।",
    summaryEn:
      "From Satish Dhawan Space Centre, Sriharikota, ISRO launched an advanced radar imaging satellite to boost agriculture monitoring and disaster response.",
    bulletPointsHi: [
      "प्रक्षेपण यान (Launch Vehicle): PSLV-XL रॉकेट द्वारा सटीक प्रक्षेपण।",
      "कक्षा (Orbit): 510 किमी ऊंचाई वाली सूर्य-तुल्यकालिक ध्रुवीय कक्षा (Sun-Synchronous Polar Orbit)।",
      "मिशन उद्देश्य: बादलों और रात के समय भी उच्च-रिज़ॉल्यूशन भू-अवलोकन डेटा उपलब्ध कराना।",
    ],
    bulletPointsEn: [
      "Launch Vehicle: Precision lift-off aboard ISRO's workhorse PSLV-XL rocket.",
      "Orbit: Placed into a 510 km Sun-Synchronous Polar Orbit (SSPO).",
      "Mission Objective: All-weather, day-and-night high-resolution Earth imaging for agriculture and disaster mapping.",
    ],
    examKeyPointHi:
      "Science & Tech: ISRO की स्थापना 15 अगस्त 1969 को हुई थी और इसका मुख्यालय बेंगलुरु (कर्नाटक) में स्थित है।",
    examKeyPointEn:
      "Exam Key Point: ISRO was founded on 15 August 1969 and is headquartered in Bengaluru, Karnataka.",
    relevantExams: ["SSC CGL", "Railway NTPC", "MPPSC Prelims"],
    source: "ISRO / PIB",
  },
];

export const DEFAULT_DISCLAIMER_EN =
  'Note: This website was created for Current Affairs and Educational Purposes Only. || Disclaimer || Some content is used under fair use for Educational Purposes. Copyright Disclaimer: Under Section 107 of the Copyright Act 1976, allowance is made for "fair use" for purposes such as criticism, comment, news reporting, teaching, scholarship, and research. Fair use is a use permitted by copyright statute that might otherwise be infringing. Non-profit, educational or personal use tips the balance in favor of fair use.';

export const DEFAULT_DISCLAIMER_HI =
  'नोट: यह वेबसाइट केवल करंट अफेयर्स और शैक्षिक उद्देश्यों के लिए बनाई गई है। || अस्वीकरण || कुछ सामग्री शैक्षिक उद्देश्यों के लिए फेयर यूज़ (उचित उपयोग) के अंतर्गत उपयोग की गई है। कॉपीराइट अस्वीकरण: कॉपीराइट अधिनियम 1976 की धारा 107 के अंतर्गत आलोचना, टिप्पणी, समाचार रिपोर्टिंग, शिक्षण, छात्रवृत्ति और अनुसंधान जैसे उद्देश्यों के लिए "फेयर यूज़" की अनुमति दी जाती है।';

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  email: "Inspirecurrentstudy01@gmail.com",
  telegramUrl: "https://t.me/InspireCurrentStudy",
  youtubeUrl: "https://www.youtube.com/channel/UCArGMgkXuNoW4Y0u9SgRW4w",
  instagramUrl: "https://www.instagram.com/inspire_current_study01/",
  whatsappChannelUrl: "",
  upiId: "",
  upiQrUrl: "",
  bottomDisclaimerEnabled: true,
  bottomDisclaimerEn: DEFAULT_DISCLAIMER_EN,
  bottomDisclaimerHi: DEFAULT_DISCLAIMER_HI,
  tickerHeadlines: [
    "MPPSC Prelims 2026: Exam Calendar & Syllabus Updated",
    "RPF Constable 220-Page PYQ E-Book (₹49) & Khel Ratna PPTX (₹29) Live",
    "MP Police (SI, ASI, Constable) & UP Police Exam Tracker Updated",
    "TCS/NTA Exam-Grade Hindi & English Typing Test Now Live",
  ],
  tickerItems: [
    {
      id: "tk-1",
      text: "MPPSC Prelims 2026: Exam Calendar & Syllabus Updated",
      link: "/#exams",
      enabled: true,
    },
    {
      id: "tk-2",
      text: "RPF Constable 220-Page PYQ E-Book (₹49) & Khel Ratna PPTX (₹29) Live",
      link: "/#ebooks",
      enabled: true,
    },
    {
      id: "tk-3",
      text: "MP Police (SI, ASI, Constable) & UP Police Exam Tracker Updated",
      link: "/#exams",
      enabled: true,
    },
    {
      id: "tk-4",
      text: "TCS/NTA Exam-Grade Hindi & English Typing Test Now Live",
      link: "/typing-test",
      enabled: true,
    },
  ],
  sectionVisibility: {
    news: true,
    community: true,
    monthly: true,
    ebooks: true,
    videos: true,
    quiz: true,
    typingSpotlight: true,
    exams: true,
  },
};

export const COMMUNITY_POSTS: CommunityPostItem[] = [
  {
    id: "cp-inspiretion-01",
    category: "Inspiration",
    captionHi:
      "नियत साफ रखिए... नियति अपने आप बदल जाती है ॥ क्योंकि सबूत इंसान को चाहिए ... ईश्वर तो सब जानता है ॥",
    captionEn:
      "Keep your intentions pure — destiny transforms on its own. Humans seek proof, while the Almighty knows everything.",
    images: ["/images/community/inspiretion-quote.png"],
    status: "Published",
    reactions: 214,
    createdAt: "2026-12-21T08:00:00.000Z",
  },
  {
    id: "cp-01",
    category: "Akashvani",
    captionHi:
      "आकाशवाणी समाचार सार: केंद्रीय मंत्रिमंडल ने नई उच्च शिक्षा छात्रवृत्ति योजना और डिजिटल अध्ययन मिशन को मंजूरी दी। SSC CGL व MPPSC के लिए महत्वपूर्ण बिंदु।",
    captionEn:
      "Akashvani News Brief: Union Cabinet approves expanded Higher Education Scholarship & Digital Study Mission — key takeaway for SSC CGL & MPPSC.",
    images: ["/images/community/community-akashvani.jpg"],
    status: "Published",
    reactions: 142,
    createdAt: "2026-12-20T08:30:00.000Z",
  },
  {
    id: "cp-02",
    category: "Exam Alert",
    captionHi:
      "Railway NTPC (Undergraduate & Graduate) और ALP / Technician छात्रों के लिए Science & Static GK की 181-पेज की ई-बुक अपडेट कर दी गई है।",
    captionEn:
      "Updated 181-page All-Subject GK E-Book is now live for Railway NTPC (UG & Graduate), ALP & Technician aspirants.",
    images: ["/images/community/community-railway.jpg"],
    status: "Published",
    reactions: 98,
    createdAt: "2026-12-19T14:15:00.000Z",
  },
  {
    id: "cp-03",
    category: "Current Affairs",
    captionHi:
      "MP Police (SI, ASI, Constable) और UP Police भर्ती के लिए मध्य प्रदेश व उत्तर प्रदेश सामान्य ज्ञान का विशेष कैप्सूल देखें।",
    captionEn:
      "Special State GK Capsule for MP Police (SI, ASI, Constable) and UP Police recruitment exams is now available.",
    images: ["/images/community/community-police.jpg"],
    status: "Published",
    reactions: 116,
    createdAt: "2026-12-18T11:00:00.000Z",
  },
];
export const MONTHLY_PDFS: MonthlyPdfIssue[] = [
  {
    id: "pptx-cm-gov-26dec",
    monthEn: "CM & Governor",
    monthHi: "मुख्यमंत्री और राज्यपाल",
    year: "2026",
    issueNumber: "PPTX · 38 Slides",
    languageTag: "Hindi + English",
    pages: 38,
    fileSize: "0.8 MB",
    isPaid: false,
    priceInr: 0,
    coverImageUrl: "/thumbnails/cm-gov-26dec.jpg",
    topics: [
      "All 28 States Chief Ministers & Governors (Updated Dec 2026)",
      "Union Territories Lt. Governors & Administrators",
      "Capital, Ruling Party & High-Yield PYQs",
    ],
    topicsHi: [
      "सभी 28 राज्यों के मुख्यमंत्री एवं राज्यपाल (दिसंबर 2026 अपडेट)",
      "केंद्र शासित प्रदेशों के उपराज्यपाल व प्रशासक",
      "राजधानी एवं परीक्षा-पयोगी महत्वपूर्ण तथ्य",
    ],
  },
  {
    id: "pptx-khel-ratna",
    monthEn: "Khel Ratna Puraskar",
    monthHi: "खेल रत्न पुरस्कार",
    year: "2026",
    issueNumber: "PPTX · 34 Slides",
    languageTag: "Hindi + English",
    pages: 34,
    fileSize: "0.9 MB",
    isPaid: true,
    priceInr: 29,
    coverImageUrl: "/thumbnails/khel-ratna-puraskar.jpg",
    topics: [
      "Major Dhyan Chand Khel Ratna Award Winners",
      "Arjuna, Dronacharya & National Sports Awards",
      "Sports Static GK & Olympic Milestones",
    ],
    topicsHi: [
      "मेजर ध्यानचंद खेल रत्न पुरस्कार विजेता",
      "अर्जुन, द्रोणाचार्य एवं राष्ट्रीय खेल पुरस्कार",
      "खेलकूद Static GK व अभ्यास प्रश्न",
    ],
  },
  {
    id: "pptx-khel-ratna-1",
    monthEn: "Khel Ratna (Set 2)",
    monthHi: "खेल रत्न पुरस्कार (भाग-2)",
    year: "2026",
    issueNumber: "PPTX · 32 Slides",
    languageTag: "Hindi + English",
    pages: 32,
    fileSize: "0.9 MB",
    isPaid: false,
    priceInr: 0,
    coverImageUrl: "/thumbnails/khel-ratna-puraskar-1.jpg",
    topics: [
      "Updated Sports Awards Revision Deck",
      "Important Trophies, Venues & Records",
      "One-Liner Practice MCQs",
    ],
    topicsHi: [
      "खेल पुरस्कार त्वरित रिवीज़न स्लाइड्स",
      "प्रमुख ट्रॉफी, आयोजन स्थल व कीर्तिमान",
      "महत्वपूर्ण वन-लाइनर प्रश्न",
    ],
  },
];

export const EBOOKS: EbookItem[] = [
  {
    id: "eb-rpf-con-pyq-1",
    subjectTag: "RPF Constable",
    titleHi: "RPF Constable PYQ ई-बुक (220 पेज)",
    titleEn: "RPF Constable PYQ E-Book",
    subtitle: "Complete RPF Constable Previous Year Papers — 220 Pages (6 MB)",
    pages: 220,
    formatLabel: "₹49",
    isPaid: true,
    priceInr: 49,
    coverImageUrl: "/thumbnails/rpf-con-pyq-ebook-1.png",
    accentTone: "sky",
    iconKey: "globe",
  },
  {
    id: "eb-ntpc-all-sub-gk",
    subjectTag: "Railway NTPC",
    titleHi: "रेलवे वस्तुनिष्ठ सामान्य ज्ञान (E-Book)",
    titleEn: "NTPC All Subject GK ICS E-Book",
    subtitle: "PSC · SSC · Railway · Police · Banking — 181 Pages",
    pages: 181,
    formatLabel: "Free PDF",
    isPaid: false,
    priceInr: 0,
    coverImageUrl: "/thumbnails/ebook-ntpc-all-sub-gk-ics.png",
    accentTone: "sky",
    iconKey: "globe",
  },
  {
    id: "eb-rpf-si-gk-11",
    subjectTag: "RPF",
    titleHi: "RPF SI GK PYQ हल पेपर",
    titleEn: "RPF SI GK ICS 11 PYQ",
    subtitle: "RPF Sub Inspector 2024 PYQ Bilingual Set — 72 Pages",
    pages: 72,
    formatLabel: "Free PDF",
    isPaid: false,
    priceInr: 0,
    coverImageUrl: "/thumbnails/rpf-si-gk-ics-11.png",
    accentTone: "indigo",
    iconKey: "landmark",
  },
  {
    id: "eb-hindi-english-typing",
    subjectTag: "MP Police",
    titleHi: "हिन्दी English Typing अभ्यास पुस्तिका",
    titleEn: "Hindi & English Typing PDF",
    subtitle: "MP Police / CPCT / Court Typing Practice — 9 Pages",
    pages: 9,
    formatLabel: "Free PDF",
    isPaid: false,
    priceInr: 0,
    coverImageUrl: "/thumbnails/hindi-english-typing.png",
    accentTone: "amber",
    iconKey: "map-pin",
  },
];

export const VIDEO_CLASSES: VideoClassItem[] = [
  {
    id: "vid-cm-governor-2025",
    slug: "vid-cm-governor-2025",
    youtubeId: "Cs9PqZAciEI",
    youtubeUrl: "https://youtu.be/Cs9PqZAciEI?si=l_L9h73H6Mi6-19v",
    thumbnailUrl: "https://img.youtube.com/vi/Cs9PqZAciEI/hqdefault.jpg",
    titleHi: "CM & Governor New 2025 | NewUpdate | मुख्यमंत्री और राज्यपाल 2025 | Current...",
    titleEn: "CM & Governor New 2025 | NewUpdate | मुख्यमंत्री और राज्यपाल 2025 | Current...",
    tag: "YouTube Class",
    language: "Hindi",
    duration: "18:40",
    publishedLabel: "Featured",
    instructor: "Inspire Current Study (@ics72)",
    descriptionHi:
      "सभी राज्यों के नए मुख्यमंत्री और राज्यपाल 2025-26 का पूरा अपडेट — SSC, Railway, MPPSC व पुलिस परीक्षाओं के लिए।",
    descriptionEn:
      "Complete updated list of State Chief Ministers & Governors for SSC, Railway, MPPSC & Police exams.",
    chapters: [
      { time: "00:00", labelHi: "परिचय एवं मुख्य बिंदु", labelEn: "Intro & Overview" },
      { time: "03:20", labelHi: "उत्तर भारत के राज्य", labelEn: "North Indian States" },
      { time: "09:45", labelHi: "दक्षिण व पूर्वोत्तर राज्य", labelEn: "South & North-East States" },
      { time: "14:15", labelHi: "अभ्यास प्रश्न (MCQ)", labelEn: "Practice MCQs" },
    ],
  },
  {
    id: "vid-daily-live",
    slug: "vid-daily-live",
    youtubeId: "Cs9PqZAciEI",
    youtubeUrl: "https://www.youtube.com/channel/UCArGMgkXuNoW4Y0u9SgRW4w",
    thumbnailUrl: "/thumbnails/khel-ratna-puraskar.jpg",
    titleHi: "खेल रत्न पुरस्कार एवं प्रमुख खेलकूद GK",
    titleEn: "Khel Ratna Puraskar & Sports GK",
    tag: "Sports GK",
    language: "Hindi",
    duration: "25 min",
    publishedLabel: "This Week",
    instructor: "Inspire Current Study (@ics72)",
    descriptionHi:
      "मेजर ध्यानचंद खेल रत्न पुरस्कार, अर्जुन पुरस्कार और आगामी खेल प्रतियोगिताओं का परीक्षा-केंद्रित विश्लेषण।",
    descriptionEn:
      "Exam-focused breakdown of Khel Ratna, Arjuna Awards, and upcoming sports tournaments.",
    chapters: [
      { time: "00:00", labelHi: "खेल रत्न परिचय", labelEn: "Khel Ratna Intro" },
      { time: "06:15", labelHi: "प्रमुख विजेता 2025-26", labelEn: "Key Winners 2025-26" },
      { time: "16:30", labelHi: "MCQ Practice", labelEn: "MCQ Practice" },
    ],
  },
  {
    id: "vid-ntpc-gk",
    slug: "vid-ntpc-gk",
    youtubeId: "Cs9PqZAciEI",
    youtubeUrl: "https://www.youtube.com/channel/UCArGMgkXuNoW4Y0u9SgRW4w",
    thumbnailUrl: "/thumbnails/ebook-ntpc-all-sub-gk-ics.png",
    titleHi: "Railway NTPC & RPF SI GK मैराथन",
    titleEn: "Railway NTPC & RPF SI GK Marathon",
    tag: "Railway Special",
    language: "Hindi",
    duration: "42 min",
    publishedLabel: "Popular",
    instructor: "Inspire Current Study (@ics72)",
    descriptionHi:
      "रेलवे वस्तुनिष्ठ सामान्य ज्ञान ई-बुक पर आधारित सबसे महत्वपूर्ण PYQ प्रश्नों का तेज़ रिवीज़न।",
    descriptionEn:
      "Rapid revision of high-yield PYQs from our Railway All-Subject GK E-Book.",
    chapters: [
      { time: "00:00", labelHi: "RPF SI PYQ सेट", labelEn: "RPF SI PYQ Set" },
      { time: "14:20", labelHi: "Static GK कैप्सूल", labelEn: "Static GK Capsule" },
      { time: "28:10", labelHi: "Science Rapid Fire", labelEn: "Science Rapid Fire" },
    ],
  },
];

export const DAILY_QUIZ: QuizQuestion[] = [
  {
    id: "q1",
    topicTag: "Indian Polity",
    questionHi: "भारत के राष्ट्रपति का चुनाव कौन करता है?",
    questionEn: "Who elects the President of India?",
    options: [
      { hi: "केवल लोकसभा के सदस्य", en: "Only Lok Sabha members" },
      { hi: "निर्वाचक मंडल (Electoral College)", en: "Electoral College" },
      { hi: "प्रधानमंत्री एवं मंत्रिपरिषद", en: "Prime Minister & Council of Ministers" },
      { hi: "सर्वोच्च न्यायालय के न्यायाधीश", en: "Supreme Court Judges" },
    ],
    correctIndex: 1,
    explanationHi:
      "अनुच्छेद 54 के अनुसार राष्ट्रपति का चुनाव संसद के दोनों सदनों और राज्यों की विधानसभाओं के निर्वाचित सदस्यों से बने निर्वाचक मंडल द्वारा होता है।",
    explanationEn:
      "Under Article 54, the President is elected by an Electoral College comprising elected members of both Houses of Parliament and State Legislative Assemblies.",
  },
  {
    id: "q2",
    topicTag: "Science & Space",
    questionHi: "ISRO (भारतीय अंतरिक्ष अनुसंधान संगठन) का मुख्यालय कहाँ स्थित है?",
    questionEn: "Where is the headquarters of ISRO located?",
    options: [
      { hi: "नई दिल्ली", en: "New Delhi" },
      { hi: "श्रीहरिकोटा", en: "Sriharikota" },
      { hi: "बेंगलुरु", en: "Bengaluru" },
      { hi: "अहमदाबाद", en: "Ahmedabad" },
    ],
    correctIndex: 2,
    explanationHi:
      "ISRO का मुख्यालय बेंगलुरु (कर्नाटक) में स्थित है, जबकि इसका प्रमुख प्रक्षेपण केंद्र श्रीहरिकोटा (आंध्र प्रदेश) में है।",
    explanationEn:
      "ISRO is headquartered in Bengaluru (Karnataka), while its primary launchport Satish Dhawan Space Centre is in Sriharikota.",
  },
  {
    id: "q3",
    topicTag: "Indian Economy",
    questionHi: "भारतीय रिज़र्व बैंक (RBI) की स्थापना कब हुई थी?",
    questionEn: "When was the Reserve Bank of India (RBI) established?",
    options: [
      { hi: "1935", en: "1935" },
      { hi: "1947", en: "1947" },
      { hi: "1949", en: "1949" },
      { hi: "1951", en: "1951" },
    ],
    correctIndex: 0,
    explanationHi:
      "RBI की स्थापना हिल्टन यंग कमीशन की सिफारिश पर RBI अधिनियम 1934 के तहत 1 अप्रैल 1935 को हुई थी (राष्ट्रीयकरण: 1949)।",
    explanationEn:
      "RBI was established on 1 April 1935 under the RBI Act, 1934 (Hilton Young Commission), and nationalized in 1949.",
  },
  {
    id: "q4",
    topicTag: "MP Special GK",
    questionHi: "मध्य प्रदेश का सबसे बड़ा राष्ट्रीय उद्यान कौन सा है?",
    questionEn: "Which is the largest National Park in Madhya Pradesh?",
    options: [
      { hi: "बांधवगढ़ राष्ट्रीय उद्यान", en: "Bandhavgarh National Park" },
      { hi: "पेंच राष्ट्रीय उद्यान", en: "Pench National Park" },
      { hi: "कान्हा राष्ट्रीय उद्यान", en: "Kanha National Park" },
      { hi: "पन्ना राष्ट्रीय उद्यान", en: "Panna National Park" },
    ],
    correctIndex: 2,
    explanationHi:
      "कान्हा किसली राष्ट्रीय उद्यान (मंडला-बालाघाट, ~940 वर्ग किमी) मध्य प्रदेश का सबसे बड़ा राष्ट्रीय उद्यान है और बारहसिंगा के लिए प्रसिद्ध है।",
    explanationEn:
      "Kanha National Park (~940 sq km in Mandla-Balaghat) is Madhya Pradesh's largest national park, renowned for the Barasingha.",
  },
  {
    id: "q5",
    topicTag: "Indian Constitution",
    questionHi: "भारतीय संविधान का अनुच्छेद 32 किससे संबंधित है?",
    questionEn: "Article 32 of the Indian Constitution is related to which right?",
    options: [
      { hi: "समानता का अधिकार", en: "Right to Equality" },
      { hi: "धार्मिक स्वतंत्रता का अधिकार", en: "Right to Freedom of Religion" },
      { hi: "शिक्षा का अधिकार", en: "Right to Education" },
      { hi: "संवैधानिक उपचारों का अधिकार", en: "Right to Constitutional Remedies" },
    ],
    correctIndex: 3,
    explanationHi:
      "अनुच्छेद 32 संवैधानिक उपचारों का अधिकार देता है, जिसे डॉ. भीमराव अंबेडकर ने 'संविधान की आत्मा और हृदय' कहा था।",
    explanationEn:
      "Article 32 guarantees the Right to Constitutional Remedies, called the 'Heart and Soul of the Constitution' by Dr. B.R. Ambedkar.",
  },
];

export const EXAM_CALENDAR: ExamCalendarEntry[] = [
  {
    id: "ex-mp-police-si-asi-constable",
    examName: "MP Police (SI, ASI, Constable)",
    conductingBody: "MPESB (Bhopal)",
    status: "Open",
    statusHi: "आवेदन शुरू",
    expectedDate: "Jan–Feb 2027 (Tentative)",
    categoryTag: "MP Police",
    qualifications: ["8th Pass", "10th Pass", "12th Pass", "Graduate"],
  },
  {
    id: "ex-up-police",
    examName: "UP Police (Constable & SI)",
    conductingBody: "UPPRPB (Lucknow)",
    status: "Notification Soon",
    statusHi: "जल्द सूचना",
    expectedDate: "Feb–Mar 2027 (Expected)",
    categoryTag: "UP Police",
    qualifications: ["12th Pass", "Graduate"],
  },
  {
    id: "ex-rrb-ntpc-ug-grad",
    examName: "Railways NTPC (Undergraduate & Graduate)",
    conductingBody: "Railway Recruitment Board",
    status: "Notification Soon",
    statusHi: "जल्द सूचना",
    expectedDate: "Q2 2027 (Expected)",
    categoryTag: "Railways",
    qualifications: ["12th Pass", "Graduate"],
  },
  {
    id: "ex-rrb-alp-tech",
    examName: "Railways ALP (Loco Pilot) & Technician",
    conductingBody: "Railway Recruitment Board",
    status: "Upcoming",
    statusHi: "आगामी",
    expectedDate: "Q3 2027 (Expected)",
    categoryTag: "Railways",
    qualifications: ["10th Pass", "ITI Pass"],
  },
  {
    id: "ex-ssc-cgl",
    examName: "SSC CGL (Tier 1)",
    conductingBody: "Staff Selection Commission",
    status: "Notification Soon",
    statusHi: "जल्द सूचना",
    expectedDate: "Q2 2027 (Expected)",
    categoryTag: "SSC",
    qualifications: ["Graduate"],
  },
  {
    id: "ex-mppsc",
    examName: "MPPSC Prelims",
    conductingBody: "MP Public Service Commission",
    status: "Open",
    statusHi: "आवेदन शुरू",
    expectedDate: "Mar 2027 (Tentative)",
    categoryTag: "MPPSC",
    qualifications: ["Graduate"],
  },
];

export const TEST_SERIES_CATEGORIES = [
  "SSC",
  "Railways",
  "MP Police/ASI",
  "CPCT",
  "CAPF/BSF HCM",
  "CRPF HCM",
  "SSB HCM",
  "MPPSC",
  "UP Police",
  "General",
] as const;

export interface TestSeriesItem {
  id: string;
  titleEn: string;
  titleHi: string;
  examCategory: string;
  descriptionEn?: string;
  descriptionHi?: string;
  testCount: number;
  durationMinutes: number;
  isPro: boolean;
  unlocked?: boolean;
  targetUrl?: string;
  sortOrder?: number;
  active?: boolean;
}

export const DEFAULT_TEST_SERIES: TestSeriesItem[] = [
  {
    id: "ts-ssc-cgl",
    titleEn: "SSC CGL & CHSL Complete Mock Series",
    titleHi: "SSC CGL व CHSL संपूर्ण मॉक टेस्ट सीरीज़",
    examCategory: "SSC",
    descriptionEn: "Tier 1 & Tier 2 full-length bilingual mock tests with latest TCS pattern.",
    descriptionHi: "नवीनतम TCS पैटर्न पर आधारित Tier 1 व Tier 2 द्विभाषी मॉक टेस्ट।",
    testCount: 25,
    durationMinutes: 60,
    isPro: false,
    targetUrl: "/quiz",
    sortOrder: 1,
    active: true,
  },
  {
    id: "ts-railways-ntpc",
    titleEn: "Railways NTPC & Group D CBT Series",
    titleHi: "रेलवे NTPC व Group D CBT टेस्ट सीरीज़",
    examCategory: "Railways",
    descriptionEn: "GK, GS, Maths & Reasoning sectional + full CBT mock tests.",
    descriptionHi: "GK, GS, गणित और रीजनिंग के सेक्शनल व फुल CBT मॉक टेस्ट।",
    testCount: 20,
    durationMinutes: 90,
    isPro: false,
    targetUrl: "/quiz",
    sortOrder: 2,
    active: true,
  },
  {
    id: "ts-mp-police-asi",
    titleEn: "MP Police Constable & ASI (LDC) Pro Series",
    titleHi: "MP पुलिस कांस्टेबल व ASI (LDC) प्रो सीरीज़",
    examCategory: "MP Police/ASI",
    descriptionEn: "MP GK, Hindi, Computer & Typing skill mocks tailored for MP Police & ASI.",
    descriptionHi: "MP GK, हिंदी, कंप्यूटर और टाइपिंग स्किल टेस्ट का संपूर्ण अभ्यास।",
    testCount: 30,
    durationMinutes: 120,
    isPro: true,
    targetUrl: "/typing-test",
    sortOrder: 3,
    active: true,
  },
  {
    id: "ts-cpct",
    titleEn: "CPCT Score Booster (Computer + Typing)",
    titleHi: "CPCT स्कोर बूस्टर (कंप्यूटर + टाइपिंग)",
    examCategory: "CPCT",
    descriptionEn: "75-minute CPCT pattern MCQs + Hindi/English typing evaluation tests.",
    descriptionHi: "CPCT पैटर्न के 75 मिनट MCQ व हिंदी/अंग्रेजी टाइपिंग मूल्यांकन टेस्ट।",
    testCount: 15,
    durationMinutes: 75,
    isPro: false,
    targetUrl: "/typing-test",
    sortOrder: 4,
    active: true,
  },
  {
    id: "ts-capf-bsf-hcm",
    titleEn: "CAPF / BSF HCM Departmental & Open Series",
    titleHi: "CAPF / BSF HCM विभागीय व ओपन टेस्ट सीरीज़",
    examCategory: "CAPF/BSF HCM",
    descriptionEn: "Clerical aptitude, Hindi/English & 35/30 WPM skill test mocks.",
    descriptionHi: "क्लैरिकल एप्टीट्यूड, हिंदी/अंग्रेजी व 35/30 WPM स्किल टेस्ट मॉक।",
    testCount: 20,
    durationMinutes: 100,
    isPro: true,
    targetUrl: "/typing-test",
    sortOrder: 5,
    active: true,
  },
  {
    id: "ts-crpf-hcm",
    titleEn: "CRPF HCM Full Length & Skill Test Series",
    titleHi: "CRPF HCM फुल लेंथ व स्किल टेस्ट सीरीज़",
    examCategory: "CRPF HCM",
    descriptionEn: "100-question CBT mocks plus strict CRPF backspace-rule typing drills.",
    descriptionHi: "100 प्रश्नों के CBT मॉक और सख्त बैकस्पेस नियम वाले टाइपिंग अभ्यास।",
    testCount: 18,
    durationMinutes: 90,
    isPro: true,
    targetUrl: "/typing-test",
    sortOrder: 6,
    active: true,
  },
  {
    id: "ts-ssb-hcm",
    titleEn: "SSB HCM Written + Typing Master Series",
    titleHi: "SSB HCM लिखित + टाइपिंग मास्टर सीरीज़",
    examCategory: "SSB HCM",
    descriptionEn: "Complete SSB Head Constable Ministerial CBT & typing speed mocks.",
    descriptionHi: "SSB हेड कांस्टेबल मिनिस्टीरियल CBT व टाइपिंग स्पीड मॉक टेस्ट।",
    testCount: 16,
    durationMinutes: 120,
    isPro: true,
    targetUrl: "/typing-test",
    sortOrder: 7,
    active: true,
  },
];
