import type { Language } from "@/data/mockContent";

export const ADMIN_TOUR_STORAGE_KEY = "ics_admin_tour_completed";

export type AdminTabId =
  | "overview"
  | "articles"
  | "community"
  | "ebooks"
  | "videos"
  | "exams"
  | "typing"
  | "orders"
  | "users"
  | "quiz"
  | "test-series"
  | "settings";

export interface AdminTourStep {
  id: string;
  tabId: AdminTabId | "security";
  titleEn: string;
  titleHi: string;
  whatEn: string;
  whatHi: string;
  stepsEn: string[];
  stepsHi: string[];
}

export const ADMIN_TOUR_STEPS: AdminTourStep[] = [
  {
    id: "overview",
    tabId: "overview",
    titleEn: "Overview Dashboard",
    titleHi: "ओवरव्यू डैशबोर्ड",
    whatEn:
      "Get a real-time snapshot of your entire platform — users, revenue, paid orders, active Typing Pro passes, and published study content.",
    whatHi:
      "यहाँ से आप पूरे प्लेटफॉर्म की लाइव स्थिति देख सकते हैं — कुल यूज़र्स, कमाई, पेड ऑर्डर्स, एक्टिव टाइपिंग प्रो और प्रकाशित सामग्री।",
    stepsEn: [
      "Check the 8 metric cards at the top; click any card to jump directly to that section.",
      "Review the Recent Content & Activity table to verify newly published items.",
      "Use the top-right quick buttons (+ New Article, + Job Alert, + Upload PDF) for fast publishing.",
    ],
    stepsHi: [
      "ऊपर दिए गए 8 मुख्य कार्ड देखें; किसी भी कार्ड पर क्लिक करके सीधे उस सेक्शन में जाएँ।",
      "Recent Content & Activity टेबल में हाल ही में जोड़ी गई सामग्री की जाँच करें।",
      "तेज़ी से काम करने के लिए ऊपर दाईं ओर (+ New Article, + Job Alert, + Upload PDF) बटन का उपयोग करें।",
    ],
  },
  {
    id: "articles",
    tabId: "articles",
    titleEn: "Current Affairs & Headlines",
    titleHi: "करेंट अफेयर्स और हेडलाइन्स",
    whatEn:
      "Publish bilingual (Hindi + English) daily current affairs articles with dates and manage the top scrolling news ticker.",
    whatHi:
      "रोज़ाना के हिंदी व अंग्रेज़ी करेंट अफेयर्स लेख तारीख के साथ प्रकाशित करें और ऊपर चलने वाली हेडलाइन पट्टी (Ticker) अपडेट करें।",
    stepsEn: [
      "Fill in Slug, Category, Date Label (e.g., Today / 25 Dec 2026), Headlines, Summary, and Exam Key Points.",
      "Upload a cover image (optional) and click Publish Article — it appears immediately on the site and /current-affairs.",
      "Use Edit or Delete (with confirmation) on any existing article, and manage scrolling headlines in Settings & Tickers.",
    ],
    stepsHi: [
      "Slug, श्रेणी, तारीख लेबल (जैसे Today / 25 Dec 2026), हेडलाइन, सारांश और परीक्षा के मुख्य बिंदु भरें।",
      "कवर इमेज अपलोड करें (वैकल्पिक) और Publish Article दबाएँ — यह तुरंत वेबसाइट पर दिखने लगेगा।",
      "किसी भी पुराने लेख को Edit या Delete कर सकते हैं; ऊपर की स्क्रॉलिंग हेडलाइन्स Settings & Tickers से बदलें।",
    ],
  },
  {
    id: "community",
    tabId: "community",
    titleEn: "Community Feed / Updates",
    titleHi: "कम्युनिटी फ़ीड / अपडेट्स",
    whatEn:
      "Share inspirational quotes, Akashvani audio/news briefs, and quick exam alerts with students on the home feed.",
    whatHi:
      "छात्रों के लिए प्रेरणादायक कोट्स, आकाशवाणी समाचार सार और त्वरित परीक्षा अलर्ट कम्युनिटी फ़ीड पर पोस्ट करें।",
    stepsEn: [
      "Select a category (Inspiration, Akashvani, Exam Alert, or Current Affairs).",
      "Write bilingual captions, upload 1 or more photos, and choose Published or Scheduled.",
      "Switch between Published / Scheduled / Archived tabs on the right to update status or edit posts.",
    ],
    stepsHi: [
      "श्रेणी चुनें (Inspiration, Akashvani, Exam Alert या Current Affairs)।",
      "हिंदी/अंग्रेज़ी कैप्शन लिखें, फोटो अपलोड करें और Published या Scheduled स्थिति चुनें।",
      "दाईं ओर Published / Scheduled / Archived टैब से पोस्ट की स्थिति बदलें या एडिट करें।",
    ],
  },
  {
    id: "ebooks",
    tabId: "ebooks",
    titleEn: "E-Books, PDFs & Free Abhyas",
    titleHi: "ई-बुक्स, PDFs और फ्री अभ्यास",
    whatEn:
      "Upload study PDFs, monthly digests, or Free Abhyas booklets to Cloudinary and control Free vs Paid access.",
    whatHi:
      "अध्ययन PDF, मासिक पत्रिका या फ्री अभ्यास पुस्तिकाएँ Cloudinary पर अपलोड करें और Free या Paid एक्सेस सेट करें।",
    stepsEn: [
      "Choose E-Book or Monthly Digest, then select Free (Abhyas) or Paid and set the price in INR (₹).",
      "Upload the PDF file and cover thumbnail — Paid PDFs are automatically stored securely as authenticated assets.",
      "For Paid PDFs, optionally upload 1–2 sample preview page images so students can preview before buying.",
      "Add title, subject tag, and page count, then click Save. Verify it appears in the list on the right.",
    ],
    stepsHi: [
      "E-Book या Monthly Digest चुनें, फिर Free (अभ्यास) या Paid चुनकर ₹ में कीमत भरें।",
      "PDF फाइल और कवर इमेज अपलोड करें — Paid PDFs सुरक्षित तरीके से सेव होते हैं और केवल पेमेंट के बाद खुलते हैं।",
      "Paid PDF के लिए 1–2 सैंपल प्रीव्यू पेज इमेज भी अपलोड कर सकते हैं ताकि छात्र खरीदने से पहले सैंपल देख सकें।",
      "शीर्षक, विषय टैग और पेज संख्या भरकर Save करें और दाईं ओर सूची में जांचें।",
    ],
  },
  {
    id: "typing",
    tabId: "typing",
    titleEn: "Typing Test Hub",
    titleHi: "टाइपिंग टेस्ट हब",
    whatEn:
      "Manage Hindi & English typing passages for SSC, CPCT, MP Police/ASI, CAPF/CRPF/SSB HCM, plus Typing Pro plans and rules.",
    whatHi:
      "SSC, CPCT, MP Police/ASI, CAPF/CRPF/SSB HCM आदि परीक्षाओं के लिए हिंदी/अंग्रेज़ी टाइपिंग पैसेज और Pro प्लान मैनेज करें।",
    stepsEn: [
      "Select the Exam Category (e.g., SSC CGL/CHSL, CPCT, MP Police / ASI) and Language (English or Hindi).",
      "Paste clean passage text (Word .docx formatting is auto-cleaned) and toggle Free Demo vs Pro.",
      "In the same tab, you can also edit Typing Pro subscription plans and durations.",
    ],
    stepsHi: [
      "परीक्षा श्रेणी (जैसे SSC CGL/CHSL, CPCT, MP Police / ASI) और भाषा (English या Hindi) चुनें।",
      "पैसेज टेक्स्ट पेस्ट करें (Word की अतिरिक्त फॉर्मेटिंग अपने-आप साफ़ हो जाती है) और Free Demo या Pro चुनें।",
      "इसी टैब में आप Typing Pro प्लान की कीमत और अवधि भी अपडेट कर सकते हैं।",
    ],
  },
  {
    id: "test-series",
    tabId: "test-series",
    titleEn: "Test Series",
    titleHi: "टेस्ट सीरीज़",
    whatEn:
      "Create exam-wise mock test series cards (SSC, Railways, MP Police/ASI, CPCT, CAPF/BSF, CRPF, SSB HCM) with Free/Pro control.",
    whatHi:
      "परीक्षा-वार मॉक टेस्ट सीरीज़ बनाएँ (SSC, Railways, MP Police/ASI, CPCT, CAPF/BSF, CRPF, SSB HCM) और Free/Pro सेट करें।",
    stepsEn: [
      "Pick an Exam Category and enter English + Hindi titles and short descriptions.",
      "Set Number of Tests, Duration (in minutes), and the Target Route (/quiz or /typing-test).",
      "Use the one-click Make Free / Make Pro button in the list to lock or unlock any series anytime.",
    ],
    stepsHi: [
      "परीक्षा श्रेणी चुनें और हिंदी + अंग्रेज़ी में शीर्षक व विवरण भरें।",
      "टेस्ट की संख्या, समय (मिनट में) और टारगेट रूट (/quiz या /typing-test) सेट करें।",
      "दाईं ओर सूची में दिए गए Make Free / Make Pro बटन से किसी भी सीरीज़ को तुरंत लॉक या अनलॉक करें।",
    ],
  },
  {
    id: "exams",
    tabId: "exams",
    titleEn: "Exam Calendar & Job Alerts",
    titleHi: "एग्जाम कैलेंडर और जॉब अलर्ट्स",
    whatEn:
      "Publish SarkariResult-style job notifications, exam dates, fees, eligibility, and official apply/admit-card/result links.",
    whatHi:
      "सरकारी नौकरी अलर्ट, परीक्षा तिथियाँ, आवेदन शुल्क, योग्यता और ऑफिशियल अप्लाई/एडमिट कार्ड/रिज़ल्ट लिंक प्रकाशित करें।",
    stepsEn: [
      "Enter Exam Name, Conducting Body, Alert Type (Latest Job / Admit Card / Result), and Status (Open / Upcoming).",
      "Add important dates, application fees, required qualifications, and official URLs.",
      "Click Save to publish; edit anytime when admit cards or results are announced, or delete old entries.",
    ],
    stepsHi: [
      "परीक्षा का नाम, विभाग, अलर्ट प्रकार (Latest Job / Admit Card / Result) और स्थिति (Open / Upcoming) चुनें।",
      "महत्वपूर्ण तिथियाँ, शुल्क, शैक्षणिक योग्यता और ऑफिशियल लिंक भरें।",
      "Save पर क्लिक करें; एडमिट कार्ड या रिज़ल्ट आने पर कभी भी Edit करें या पुराने अलर्ट Delete करें।",
    ],
  },
  {
    id: "orders",
    tabId: "orders",
    titleEn: "Users, Orders & Coupons",
    titleHi: "यूज़र्स, ऑर्डर्स और कूपन",
    whatEn:
      "Track Razorpay & UPI orders, activate/extend student Typing Pro passes, and create scoped discount coupons.",
    whatHi:
      "Razorpay व UPI ऑर्डर्स देखें, छात्रों के Typing Pro पास एक्टिवेट/बढ़ाएँ और डिस्काउंट कूपन बनाएँ।",
    stepsEn: [
      "In Orders & Payments, verify pending UPI IDs (Approve / Reject) and inspect paid E-Book & Typing orders.",
      "In Users & Subscribers, search any student to activate (+30d), extend, or revoke Typing Pro access.",
      "In Typing & Coupons, create % or Flat-₹ coupons and set Scope (All / E-Books / Typing Pro).",
    ],
    stepsHi: [
      "Orders & Payments टैब में पेंडिंग UPI ID को Approve/Reject करें और सभी पेड ऑर्डर्स देखें।",
      "Users & Subscribers टैब में किसी भी छात्र को खोजकर Typing Pro (+30 दिन) चालू, विस्तारित या बंद करें।",
      "Typing & Coupons में % या Flat ₹ डिस्काउंट कूपन बनाएँ और Scope (All / E-Books / Typing Pro) चुनें।",
    ],
  },
  {
    id: "security",
    tabId: "security",
    titleEn: "Security Settings (2FA & Password)",
    titleHi: "सिक्योरिटी सेटिंग्स (2FA व पासवर्ड)",
    whatEn:
      "Protect your admin account with TOTP Authenticator 2FA, safe password changes, and one-click Logout All Devices.",
    whatHi:
      "अपने एडमिन अकाउंट को 2FA (Authenticator App), सुरक्षित पासवर्ड बदलाव और Logout All Devices से सुरक्षित रखें।",
    stepsEn: [
      "Open '2FA & Sessions' from the bottom of the left sidebar.",
      "Changing your admin password automatically increments tokenVersion and logs out all other active sessions.",
      "Keep Authenticator 2FA enabled and use 'Logout All Devices' immediately if you ever suspect unauthorized access.",
    ],
    stepsHi: [
      "बाईं ओर के साइडबार में सबसे नीचे '2FA & Sessions' पर क्लिक करें।",
      "एडमिन पासवर्ड बदलने पर पुराने सभी सेशन अपने-आप लॉग-आउट हो जाते हैं (tokenVersion सुरक्षा)।",
      "Authenticator 2FA हमेशा चालू रखें और किसी भी संदेह पर तुरंत 'Logout All Devices' का उपयोग करें।",
    ],
  },
];

export interface TabGuideInfo {
  titleEn: string;
  titleHi: string;
  stepsEn: string[];
  stepsHi: string[];
}

export const ADMIN_TAB_GUIDES: Record<AdminTabId, TabGuideInfo> = {
  overview: {
    titleEn: "How to Use Overview",
    titleHi: "ओवरव्यू कैसे इस्तेमाल करें?",
    stepsEn: ADMIN_TOUR_STEPS[0].stepsEn,
    stepsHi: ADMIN_TOUR_STEPS[0].stepsHi,
  },
  articles: {
    titleEn: "How to Publish Current Affairs",
    titleHi: "करेंट अफेयर्स कैसे प्रकाशित करें?",
    stepsEn: ADMIN_TOUR_STEPS[1].stepsEn,
    stepsHi: ADMIN_TOUR_STEPS[1].stepsHi,
  },
  community: {
    titleEn: "How to Post Community Updates",
    titleHi: "कम्युनिटी अपडेट्स कैसे पोस्ट करें?",
    stepsEn: ADMIN_TOUR_STEPS[2].stepsEn,
    stepsHi: ADMIN_TOUR_STEPS[2].stepsHi,
  },
  ebooks: {
    titleEn: "How to Upload E-Books & Free Abhyas PDFs",
    titleHi: "ई-बुक्स व फ्री अभ्यास PDF कैसे अपलोड करें?",
    stepsEn: ADMIN_TOUR_STEPS[3].stepsEn,
    stepsHi: ADMIN_TOUR_STEPS[3].stepsHi,
  },
  videos: {
    titleEn: "How to Manage Video Classes",
    titleHi: "वीडियो क्लासेस कैसे जोड़ें?",
    stepsEn: [
      "Paste the YouTube Video ID or full URL and enter bilingual Hindi + English titles.",
      "Add a subject tag (e.g., MP GK, SSC Maths) and duration (e.g., 18:30).",
      "Click Save Video Class; use Edit or Delete anytime from the list.",
    ],
    stepsHi: [
      "YouTube वीडियो ID या पूरा लिंक पेस्ट करें और हिंदी + अंग्रेज़ी शीर्षक भरें।",
      "विषय टैग (जैसे MP GK, SSC Maths) और समय अवधि (जैसे 18:30) लिखें।",
      "Save पर क्लिक करें; सूची से कभी भी Edit या Delete करें।",
    ],
  },
  exams: {
    titleEn: "How to Manage Exam Calendar & Job Alerts",
    titleHi: "एग्जाम कैलेंडर कैसे अपडेट करें?",
    stepsEn: ADMIN_TOUR_STEPS[6].stepsEn,
    stepsHi: ADMIN_TOUR_STEPS[6].stepsHi,
  },
  quiz: {
    titleEn: "How to Add Daily Quiz MCQs",
    titleHi: "दैनिक क्विज़ प्रश्न (MCQ) कैसे जोड़ें?",
    stepsEn: [
      "Enter Topic Tag, Quiz Date, and bilingual Question text (Hindi & English).",
      "Fill all 4 options in Hindi & English, select the Correct Option (A/B/C/D), and add an explanation.",
      "Keep 'Active in Daily Quiz' checked and click Save Question.",
    ],
    stepsHi: [
      "विषय टैग, क्विज़ की तारीख और हिंदी + अंग्रेज़ी में प्रश्न लिखें।",
      "चारों विकल्प (A, B, C, D) हिंदी व अंग्रेज़ी में भरें, सही उत्तर चुनें और व्याख्या लिखें।",
      "'Active in Daily Quiz' टिक रहने दें और Save Question पर क्लिक करें।",
    ],
  },
  "test-series": {
    titleEn: "How to Manage Test Series",
    titleHi: "टेस्ट सीरीज़ कैसे मैनेज करें?",
    stepsEn: ADMIN_TOUR_STEPS[5].stepsEn,
    stepsHi: ADMIN_TOUR_STEPS[5].stepsHi,
  },
  typing: {
    titleEn: "How to Manage Typing Passages, Plans & Coupons",
    titleHi: "टाइपिंग पैसेज, प्लान व कूपन कैसे मैनेज करें?",
    stepsEn: [
      "Add or edit Hindi/English passages by selecting the exam category and toggling Free Demo vs Pro.",
      "Update Typing Pro plans (title, duration, price, popular badge) directly in the Plans panel.",
      "Create discount coupons with % or Flat ₹ off and choose Scope (All / E-Books / Typing Pro).",
    ],
    stepsHi: [
      "परीक्षा श्रेणी चुनकर हिंदी/अंग्रेज़ी टाइपिंग पैसेज जोड़ें और Free Demo या Pro चुनें।",
      "Plans पैनल में Typing Pro प्लान की कीमत और अवधि अपडेट करें।",
      "Coupons पैनल में % या Flat ₹ कूपन बनाएँ और Scope (All / E-Books / Typing Pro) चुनें।",
    ],
  },
  orders: {
    titleEn: "How to Verify Orders & UPI Payments",
    titleHi: "ऑर्डर्स और UPI पेमेंट कैसे जांचें?",
    stepsEn: [
      "Review pending manual UPI ID submissions and click Approve after verifying in your bank/UPI app.",
      "Track all Razorpay E-Book and Typing Pro orders with status badges (Paid / Created / Failed).",
      "Use the top search bar to filter orders by student email, UPI ID, or order ID.",
    ],
    stepsHi: [
      "पेंडिंग UPI ID को अपने बैंक/UPI ऐप में जांचने के बाद Approve या Reject करें।",
      "सभी Razorpay ई-बुक और टाइपिंग प्रो ऑर्डर्स की स्थिति (Paid / Created / Failed) देखें।",
      "ऊपर दिए गए सर्च बॉक्स से किसी भी ईमेल, UPI ID या ऑर्डर ID को तुरंत खोजें।",
    ],
  },
  users: {
    titleEn: "How to Manage Students & Subscribers",
    titleHi: "यूज़र्स और सब्सक्राइबर्स कैसे मैनेज करें?",
    stepsEn: [
      "Search students by name, email, or role using the top search bar.",
      "Click Activate / Extend (+30d) or Revoke to manually manage a student's Typing Pro pass.",
      "Review WhatsApp/Email alert subscribers in the right-hand panel.",
    ],
    stepsHi: [
      "ऊपर दिए गए सर्च बॉक्स से किसी भी छात्र को नाम या ईमेल से खोजें।",
      "किसी छात्र का Typing Pro पास चालू (+30 दिन), बढ़ाने या बंद करने के लिए संबंधित बटन दबाएँ।",
      "दाईं ओर व्हाट्सएप/ईमेल अलर्ट सब्सक्राइबर्स की सूची देखें।",
    ],
  },
  settings: {
    titleEn: "How to Update Site Settings & Tickers",
    titleHi: "साइट सेटिंग्स और टिकर कैसे बदलें?",
    stepsEn: [
      "Update official support email, Telegram, YouTube, Instagram, and WhatsApp links.",
      "Edit backup UPI ID / QR URL and manage top scrolling ticker headlines with links.",
      "Customize or toggle the Bottom Legal Disclaimer Ticker (Hindi & English) shown at the bottom of the footer.",
      "Toggle Homepage Section Visibility checkboxes and click Save All Site Settings.",
    ],
    stepsHi: [
      "सपोर्ट ईमेल, टेलीग्राम, यूट्यूब, इंस्टाग्राम और व्हाट्सएप चैनल लिंक अपडेट करें।",
      "बैकअप UPI ID / QR अपलोड करें और ऊपर चलने वाली टिकर हेडलाइन्स जोड़ें या बदलें।",
      "फुटर के सबसे नीचे दिखने वाला अस्वीकरण टिकर (Bottom Disclaimer) हिंदी और अंग्रेज़ी में संपादित या बंद/चालू करें।",
      "होमपेज सेक्शन विज़िबिलिटी टॉगल सेट करके Save All Site Settings दबाएँ।",
    ],
  },
};

export function getAdminUiText(lang: Language) {
  const hi = lang === "hi";
  return {
    groups: {
      main: hi ? "मुख्य" : "Main",
      cms: hi ? "कंटेंट CMS" : "Content CMS",
      commerce: hi ? "कॉमर्स और टूल्स" : "Commerce & Tools",
      system: hi ? "सिस्टम" : "System",
      security: hi ? "सिक्योरिटी" : "Security",
    },
    tabs: {
      overview: hi ? "ओवरव्यू" : "Overview",
      articles: hi ? "करेंट अफेयर्स" : "Current Affairs",
      community: hi ? "कम्युनिटी पोस्ट्स" : "Community Posts",
      ebooks: hi ? "ई-बुक्स और PDFs" : "E-Books & PDFs",
      videos: hi ? "वीडियो क्लासेस" : "Video Classes",
      exams: hi ? "जॉब अलर्ट और एग्जाम" : "Job Alerts & Exams",
      quiz: hi ? "दैनिक क्विज़" : "Daily Quiz",
      "test-series": hi ? "टेस्ट सीरीज़" : "Test Series",
      typing: hi ? "टाइपिंग और कूपन" : "Typing & Coupons",
      orders: hi ? "ऑर्डर्स और पेमेंट्स" : "Orders & Payments",
      users: hi ? "यूज़र्स और सब्सक्राइबर्स" : "Users & Subscribers",
      settings: hi ? "सेटिंग्स और टिकर" : "Settings & Tickers",
    } satisfies Record<AdminTabId, string>,
    securityLink: hi ? "2FA और सेशन" : "2FA & Sessions",
    viewSite: hi ? "वेबसाइट देखें" : "View Site",
    logout: hi ? "एडमिन लॉगआउट" : "Admin Logout",
    guideBtn: hi ? "गाइड / ट्यूटोरियल" : "Guide",
    quickActions: {
      newArticle: hi ? "+ नया लेख" : "+ New Article",
      jobAlert: hi ? "+ जॉब अलर्ट" : "+ Job Alert",
      uploadPdf: hi ? "+ PDF अपलोड" : "+ Upload PDF",
    },
    kpis: {
      totalUsers: hi ? "कुल यूज़र्स" : "Total Users",
      paidOrders: hi ? "पेड ऑर्डर्स" : "Paid Orders",
      revenue: hi ? "कुल कमाई" : "Revenue",
      activePro: hi ? "एक्टिव टाइपिंग प्रो" : "Active Typing Pro",
      ebooks: hi ? "ई-बुक्स / PDFs" : "E-Books / PDFs",
      passages: hi ? "टाइपिंग पैसेज" : "Typing Passages",
      articles: hi ? "करेंट अफेयर्स लेख" : "Articles",
      testSeries: hi ? "टेस्ट सीरीज़" : "Test Series",
    },
    common: {
      loading: hi ? "CMS डेटा लोड हो रहा है..." : "Loading CMS data...",
      searchPlaceholder: (label: string) =>
        hi ? `${label} खोजें या फ़िल्टर करें...` : `Filter ${label.toLowerCase()}...`,
      clear: hi ? "साफ़ करें" : "Clear",
      edit: hi ? "एडिट" : "Edit",
      delete: hi ? "डिलीट" : "Delete",
      cancel: hi ? "रद्द करें" : "Cancel",
      cancelEdit: hi ? "एडिट रद्द करें" : "Cancel Edit",
      save: hi ? "सेव करें" : "Save",
      update: hi ? "अपडेट करें" : "Update",
      publish: hi ? "प्रकाशित करें" : "Publish",
      upload: hi ? "अपलोड करें" : "Upload",
      confirmDeleteTitle: hi ? "डिलीट की पुष्टि करें" : "Confirm Delete",
      confirmDeleteDesc: (label: string) =>
        hi
          ? `क्या आप वाकई "${label}" को स्थायी रूप से डिलीट करना चाहते हैं? इसे वापस नहीं लाया जा सकेगा।`
          : `Are you sure you want to permanently delete "${label}"? This action cannot be undone.`,
      deleting: hi ? "डिलीट हो रहा है..." : "Deleting...",
      recentActivity: hi ? "हाल की सामग्री और गतिविधि" : "Recent Content & Activity",
      noItems: hi ? "कोई सामग्री नहीं मिली।" : "No content items found.",
      rows: hi ? "पंक्तियाँ" : "rows",
    },
    badges: {
      paid: hi ? "पेड" : "Paid",
      pending: hi ? "पेंडिंग" : "Pending",
      free: hi ? "फ्री" : "FREE",
      pro: hi ? "प्रो" : "PRO",
      active: hi ? "एक्टिव" : "Active",
      hidden: hi ? "छिपा हुआ" : "HIDDEN",
      published: hi ? "प्रकाशित" : "Published",
      scheduled: hi ? "शेड्यूल्ड" : "Scheduled",
      archived: hi ? "आर्काइव्ड" : "Archived",
    },
  };
}
