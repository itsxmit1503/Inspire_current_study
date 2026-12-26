import type { AdminTabId } from "@/lib/adminI18n";

export interface SpotlightStep {
  target: string;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
}

export const ADMIN_SPOTLIGHT_TOURS: Record<AdminTabId | "security", SpotlightStep[]> = {
  overview: [
    {
      target: "overview-kpis",
      titleEn: "Live Platform Metrics",
      titleHi: "लाइव प्लेटफॉर्म आंकड़े",
      bodyEn:
        "View Total Users, Paid Orders, Revenue (₹), Active Typing Pro passes, and content counts. Click any card to jump directly to that section.",
      bodyHi:
        "यहाँ कुल यूज़र्स, पेड ऑर्डर्स, कमाई (₹), एक्टिव टाइपिंग प्रो और सामग्री की संख्या दिखती है। किसी भी कार्ड पर क्लिक करके सीधे उस सेक्शन में जाएँ।",
    },
    {
      target: "overview-quick-actions",
      titleEn: "Quick Publish Shortcuts",
      titleHi: "त्वरित प्रकाशन शॉर्टकट",
      bodyEn:
        "Use these header buttons to jump straight to publishing a New Article, Job Alert, or uploading a PDF.",
      bodyHi:
        "नया लेख, जॉब अलर्ट या PDF अपलोड करने के लिए ऊपर दिए गए इन शॉर्टकट बटनों का उपयोग करें।",
    },
    {
      target: "overview-recent-table",
      titleEn: "Recent Content & Activity",
      titleHi: "हाल की सामग्री और गतिविधि",
      bodyEn:
        "Verify your latest published articles, e-books, and job alerts here, and click Manage to jump to any item.",
      bodyHi:
        "यहाँ हाल ही में जोड़े गए लेख, ई-बुक और जॉब अलर्ट देखें और Manage पर क्लिक करके उन्हें एडिट करें।",
    },
  ],

  articles: [
    {
      target: "articles-category",
      titleEn: "Category & Date Label",
      titleHi: "श्रेणी और तारीख चुनें",
      bodyEn:
        "Select the news category (National, MP Special, Economy, etc.) and enter the date label (e.g. Today or 25 Dec 2026).",
      bodyHi:
        "समाचार की श्रेणी (National, MP Special, Economy आदि) चुनें और तारीख लिखें (जैसे Today या 25 Dec 2026)।",
    },
    {
      target: "articles-headlines",
      titleEn: "Bilingual Headlines & Summary",
      titleHi: "हिंदी और अंग्रेज़ी हेडलाइन",
      bodyEn:
        "Enter clear Hindi and English headlines, summaries, and exam key points so students can read in either language.",
      bodyHi:
        "हिंदी और अंग्रेज़ी में हेडलाइन, सारांश और परीक्षा के मुख्य बिंदु भरें ताकि छात्र दोनों भाषाओं में पढ़ सकें।",
    },
    {
      target: "articles-publish",
      titleEn: "Publish Article",
      titleHi: "लेख प्रकाशित करें",
      bodyEn:
        "Click here to save and publish the article to MongoDB — it goes live immediately on the Home page and /current-affairs.",
      bodyHi:
        "लेख को सेव और प्रकाशित करने के लिए यहाँ क्लिक करें — यह तुरंत होमपेज और /current-affairs पर लाइव हो जाएगा।",
    },
    {
      target: "articles-list",
      titleEn: "Manage Existing Articles",
      titleHi: "पुराने लेख एडिट या डिलीट करें",
      bodyEn:
        "Use Edit to load any article back into the form, or Delete (with confirmation) to remove it.",
      bodyHi:
        "किसी भी पुराने लेख को सुधारने के लिए Edit दबाएँ या हटाने के लिए Delete (पुष्टि के साथ) का उपयोग करें।",
    },
    {
      target: "sidebar-settings",
      titleEn: "Top Scrolling Headlines (Ticker)",
      titleHi: "ऊपर चलने वाली हेडलाइन्स (Ticker)",
      bodyEn:
        "To update the breaking news ticker bar at the top of the website, open Settings & Tickers from here.",
      bodyHi:
        "वेबसाइट के सबसे ऊपर चलने वाली हेडलाइन पट्टी (Ticker) बदलने के लिए यहाँ Settings & Tickers पर क्लिक करें।",
    },
  ],

  community: [
    {
      target: "community-category",
      titleEn: "Choose Post Type",
      titleHi: "पोस्ट का प्रकार चुनें",
      bodyEn:
        "Pick Inspiration (Quote), Akashvani brief, Exam Alert, or Current Affairs for this community update.",
      bodyHi:
        "इस पोस्ट के लिए Inspiration (कोट्स), Akashvani, Exam Alert या Current Affairs चुनें।",
    },
    {
      target: "community-captions",
      titleEn: "Write Bilingual Captions",
      titleHi: "हिंदी और अंग्रेज़ी कैप्शन लिखें",
      bodyEn:
        "Type your Hindi and English message here and optionally upload photos below.",
      bodyHi:
        "यहाँ हिंदी और अंग्रेज़ी में संदेश लिखें और चाहें तो नीचे फोटो भी अपलोड करें।",
    },
    {
      target: "community-publish",
      titleEn: "Save & Publish Post",
      titleHi: "पोस्ट सेव करें",
      bodyEn:
        "Click here to publish or schedule your community post.",
      bodyHi:
        "पोस्ट को तुरंत प्रकाशित या शेड्यूल करने के लिए यहाँ क्लिक करें।",
    },
    {
      target: "community-list",
      titleEn: "Filter by Status",
      titleHi: "स्थिति के अनुसार देखें",
      bodyEn:
        "Switch between Published, Scheduled, and Archived posts, change status inline, or edit/delete.",
      bodyHi:
        "Published, Scheduled और Archived टैब बदलें, या किसी भी पोस्ट को एडिट/डिलीट करें।",
    },
  ],

  ebooks: [
    {
      target: "ebooks-upload",
      titleEn: "Upload PDF to Cloudinary",
      titleHi: "PDF / फाइल अपलोड करें",
      bodyEn:
        "Select a PDF here — once uploaded, it saves to Cloudinary automatically (Paid PDFs are stored securely as authenticated assets).",
      bodyHi:
        "यहाँ PDF चुनें — अपलोड होते ही यह अपने-आप Cloudinary पर सेव हो जाएगा (Paid PDF सुरक्षित तरीके से लॉक रहते हैं)।",
    },
    {
      target: "ebooks-paid-toggle",
      titleEn: "Free (Abhyas) vs Paid Toggle",
      titleHi: "Free (अभ्यास) या Paid चुनें",
      bodyEn:
        "Check 'Paid E-Book' to require Razorpay purchase, or leave unchecked to make it a Free Abhyas download.",
      bodyHi:
        "अगर आप इसे पेड रखना चाहते हैं तो 'Paid E-Book' टिक करें, या फ्री अभ्यास PDF के लिए इसे अनटिक रहने दें।",
    },
    {
      target: "ebooks-meta",
      titleEn: "Category Tag, Pages & Price (₹)",
      titleHi: "विषय टैग, पेज और कीमत (₹)",
      bodyEn:
        "Set the subject tag, page count, and INR price (if Paid) so students see clear details before downloading or buying.",
      bodyHi:
        "विषय टैग, पेज संख्या और ₹ में कीमत (यदि Paid हो) दर्ज करें।",
    },
    {
      target: "ebooks-preview",
      titleEn: "Upload 1–2 Sample Preview Pages (Optional)",
      titleHi: "1–2 सैंपल प्रीव्यू पेज अपलोड करें (वैकल्पिक)",
      bodyEn:
        "For Paid PDFs, upload 1–2 safe sample page images here so students can inspect the quality before buying without exposing the full paid PDF.",
      bodyHi:
        "Paid PDF के लिए यहाँ 1–2 सैंपल पेज इमेज अपलोड करें — छात्र खरीदने से पहले सुरक्षित प्रीव्यू देख पाएंगे और पूरा PDF लॉक रहेगा।",
    },
    {
      target: "ebooks-publish",
      titleEn: "Save & Publish E-Book",
      titleHi: "ई-बुक सेव करें",
      bodyEn:
        "Click here to publish the E-Book or Monthly PDF to the website.",
      bodyHi:
        "ई-बुक या मासिक PDF को वेबसाइट पर लाइव करने के लिए यहाँ क्लिक करें।",
    },
    {
      target: "ebooks-list",
      titleEn: "Verify & Manage Live PDFs",
      titleHi: "लाइव PDFs की जाँच करें",
      bodyEn:
        "Toggle Free/Paid, adjust price inline, Edit details, or Delete any item from this list.",
      bodyHi:
        "यहाँ से किसी भी PDF को तुरंत Free/Paid बदलें, कीमत अपडेट करें, या Edit/Delete करें।",
    },
  ],

  typing: [
    {
      target: "typing-passage-cat",
      titleEn: "Exam Category & Language",
      titleHi: "परीक्षा श्रेणी और भाषा चुनें",
      bodyEn:
        "Choose the target exam (SSC CGL/CHSL, CPCT, MP Police/ASI, CAPF/CRPF/SSB HCM) and Hindi or English.",
      bodyHi:
        "परीक्षा श्रेणी (SSC, CPCT, MP Police/ASI, CAPF/CRPF/SSB HCM आदि) और भाषा (Hindi या English) चुनें।",
    },
    {
      target: "typing-passage-free",
      titleEn: "Free Demo vs Pro Toggle",
      titleHi: "Free Demo या Pro चुनें",
      bodyEn:
        "Enable 'Free Demo' to let all visitors practice this passage, or leave unchecked to lock it for Typing Pro users.",
      bodyHi:
        "सभी छात्रों को फ्री अभ्यास देने के लिए 'Free Demo' टिक करें, वरना यह केवल Typing Pro यूज़र्स के लिए खुलेगा।",
    },
    {
      target: "typing-passage-save",
      titleEn: "Save Typing Passage",
      titleHi: "टाइपिंग पैसेज सेव करें",
      bodyEn:
        "Paste your passage above (Word .docx formatting is auto-cleaned) and click Save Passage.",
      bodyHi:
        "ऊपर पैसेज टेक्स्ट पेस्ट करें (Word की अतिरिक्त फॉर्मेटिंग अपने-आप साफ़ हो जाती है) और Save Passage दबाएँ।",
    },
    {
      target: "typing-passage-list",
      titleEn: "Manage Passages",
      titleHi: "पैसेज सूची मैनेज करें",
      bodyEn:
        "Edit or delete existing Hindi/English passages anytime from this list.",
      bodyHi:
        "यहाँ से किसी भी हिंदी या अंग्रेज़ी पैसेज को कभी भी Edit या Delete करें।",
    },
    {
      target: "typing-coupons-section",
      titleEn: "Discount Coupons & Scope",
      titleHi: "डिस्काउंट कूपन और Scope",
      bodyEn:
        "Create % or Flat-₹ coupons and choose whether they apply to All items, E-Books only, or Typing Pro only.",
      bodyHi:
        "यहाँ % या Flat ₹ डिस्काउंट कूपन बनाएँ और Scope (All / E-Books / Typing Pro) सेट करें।",
    },
  ],

  "test-series": [
    {
      target: "ts-category",
      titleEn: "Exam Category & Target Route",
      titleHi: "परीक्षा श्रेणी और रूट चुनें",
      bodyEn:
        "Select the exam category (SSC, Railways, MP Police/ASI, CPCT, CAPF/BSF/CRPF/SSB HCM) and target route (/quiz or /typing-test).",
      bodyHi:
        "परीक्षा श्रेणी (SSC, Railways, MP Police/ASI, CPCT, CAPF/BSF/CRPF/SSB HCM) और टारगेट रूट (/quiz या /typing-test) चुनें।",
    },
    {
      target: "ts-counts",
      titleEn: "Tests Count & Duration",
      titleHi: "टेस्ट की संख्या और समय",
      bodyEn:
        "Enter how many tests are included, the duration in minutes, and sort order.",
      bodyHi:
        "कुल टेस्ट की संख्या, समय (मिनट में) और क्रम संख्या भरें।",
    },
    {
      target: "ts-pro-toggle",
      titleEn: "Free vs Pro Lock",
      titleHi: "Free या Pro सेट करें",
      bodyEn:
        "Check 'Pro (Paid / Locked)' to require an active Pro pass, or leave unchecked for Free access.",
      bodyHi:
        "सीरीज़ को Pro यूज़र्स के लिए लॉक करने हेतु 'Pro' टिक करें, या फ्री रखने के लिए अनटिक रखें।",
    },
    {
      target: "ts-save",
      titleEn: "Save Test Series",
      titleHi: "टेस्ट सीरीज़ सेव करें",
      bodyEn:
        "Click here to publish or update the Test Series on the Home page and /test-series.",
      bodyHi:
        "टेस्ट सीरीज़ को होमपेज और /test-series पेज पर लाइव करने के लिए यहाँ क्लिक करें।",
    },
    {
      target: "ts-list",
      titleEn: "One-Click Free/Pro Toggle",
      titleHi: "एक क्लिक में Free/Pro बदलें",
      bodyEn:
        "Use Make Free / Make Pro, Edit, or Delete directly on any series card here.",
      bodyHi:
        "यहाँ से किसी भी सीरीज़ को एक क्लिक में Free या Pro बदलें, या Edit/Delete करें।",
    },
  ],

  exams: [
    {
      target: "exams-name",
      titleEn: "Exam Name & Conducting Body",
      titleHi: "परीक्षा का नाम और विभाग",
      bodyEn:
        "Enter the exam title (e.g. MP Police Constable) and conducting body (e.g. MPESB).",
      bodyHi:
        "परीक्षा का नाम (जैसे MP Police Constable) और आयोजक विभाग (जैसे MPESB) लिखें।",
    },
    {
      target: "exams-status",
      titleEn: "Status Tag & Expected Date",
      titleHi: "स्थिति टैग और तारीख",
      bodyEn:
        "Set the status badge (Open, Notification Soon, Upcoming, Closed) and expected exam/application date.",
      bodyHi:
        "स्थिति टैग (Open, Notification Soon, Upcoming, Closed) और संभावित तारीख चुनें।",
    },
    {
      target: "exams-save",
      titleEn: "Publish Job Alert / Exam",
      titleHi: "जॉब अलर्ट प्रकाशित करें",
      bodyEn:
        "Click Save to publish this exam alert to the Exam Calendar and /exams.",
      bodyHi:
        "इसे एग्जाम कैलेंडर और /exams पेज पर लाइव करने के लिए Save पर क्लिक करें।",
    },
    {
      target: "exams-list",
      titleEn: "Update or Remove Old Alerts",
      titleHi: "अलर्ट एडिट या डिलीट करें",
      bodyEn:
        "Edit dates/links when admit cards or results release, or delete expired alerts.",
      bodyHi:
        "एडमिट कार्ड या रिज़ल्ट आने पर तारीखें/लिंक Edit करें या पुराने अलर्ट Delete करें।",
    },
  ],

  orders: [
    {
      target: "orders-upi-list",
      titleEn: "Verify Pending Manual UPI IDs",
      titleHi: "पेंडिंग UPI ID जाँचें",
      bodyEn:
        "Check UPI IDs / reference numbers submitted by students against your bank/UPI app, then click Approve or Reject.",
      bodyHi:
        "छात्रों द्वारा भेजे गए UPI ID / रेफरेंस नंबर को अपने बैंक/UPI ऐप में जांचने के बाद Approve या Reject करें।",
    },
    {
      target: "orders-ebook-list",
      titleEn: "Paid & Pending Razorpay Orders",
      titleHi: "Razorpay ऑर्डर्स देखें",
      bodyEn:
        "Track all E-Book and Typing Pro orders along with Paid / Created / Failed status badges.",
      bodyHi:
        "सभी ई-बुक और टाइपिंग प्रो ऑर्डर्स व उनकी Paid / Created / Failed स्थिति यहाँ देखें।",
    },
    {
      target: "sidebar-typing",
      titleEn: "Manage Coupons & Pro Plans",
      titleHi: "कूपन और प्लान मैनेज करें",
      bodyEn:
        "Open Typing & Coupons in the sidebar to create discount codes or adjust Pro plan pricing.",
      bodyHi:
        "डिस्काउंट कूपन बनाने या Pro प्लान की कीमत बदलने के लिए साइडबार में Typing & Coupons खोलें।",
    },
    {
      target: "sidebar-users",
      titleEn: "Manage Student Accounts",
      titleHi: "छात्रों के अकाउंट मैनेज करें",
      bodyEn:
        "Open Users & Subscribers to manually activate, extend, or revoke a student's Pro pass.",
      bodyHi:
        "किसी भी छात्र का Pro पास मैन्युअली चालू या बंद करने के लिए Users & Subscribers खोलें।",
    },
  ],

  users: [
    {
      target: "users-list",
      titleEn: "Registered Students & Pro Passes",
      titleHi: "रजिस्टर्ड छात्र और Pro पास",
      bodyEn:
        "Search students above and use Activate (+30d), Extend, or Revoke to manage their Typing Pro & Test Series access.",
      bodyHi:
        "ऊपर सर्च बॉक्स से किसी भी छात्र को खोजें और Activate (+30d), Extend या Revoke बटन से Pro पास मैनेज करें।",
    },
    {
      target: "users-subscribers",
      titleEn: "Alert Subscribers",
      titleHi: "अलर्ट सब्सक्राइबर्स",
      bodyEn:
        "View students subscribed to WhatsApp or Email daily exam alerts.",
      bodyHi:
        "यहाँ उन छात्रों की सूची देखें जिन्होंने व्हाट्सएप या ईमेल अलर्ट सब्सक्राइब किए हैं।",
    },
  ],

  videos: [
    {
      target: "videos-form",
      titleEn: "Add YouTube Video Class",
      titleHi: "YouTube वीडियो क्लास जोड़ें",
      bodyEn:
        "Paste the YouTube URL/ID, bilingual titles, tag, and duration, then click Save.",
      bodyHi:
        "YouTube लिंक/ID, हिंदी व अंग्रेज़ी शीर्षक, टैग और समय अवधि भरकर Save दबाएँ।",
    },
    {
      target: "videos-list",
      titleEn: "Manage Video Classes",
      titleHi: "वीडियो सूची मैनेज करें",
      bodyEn: "Edit or remove existing video classes from the website here.",
      bodyHi: "यहाँ से किसी भी वीडियो क्लास को Edit या Delete करें।",
    },
  ],

  quiz: [
    {
      target: "quiz-form",
      titleEn: "Create Daily MCQ Question",
      titleHi: "दैनिक MCQ प्रश्न जोड़ें",
      bodyEn:
        "Enter Topic Tag, bilingual question, 4 options, correct answer index, and explanation, then Save.",
      bodyHi:
        "विषय टैग, हिंदी/अंग्रेज़ी प्रश्न, 4 विकल्प, सही उत्तर और व्याख्या भरकर Save करें।",
    },
    {
      target: "quiz-list",
      titleEn: "Manage Quiz Bank",
      titleHi: "क्विज़ बैंक मैनेज करें",
      bodyEn: "Edit or delete existing daily quiz MCQs from this list.",
      bodyHi: "यहाँ से किसी भी पुराने MCQ प्रश्न को Edit या Delete करें।",
    },
  ],

  settings: [
    {
      target: "settings-social",
      titleEn: "Social Links & Backup UPI",
      titleHi: "सोशल लिंक और बैकअप UPI",
      bodyEn:
        "Update support email, Telegram, YouTube, Instagram, WhatsApp links, and backup UPI ID/QR.",
      bodyHi:
        "सपोर्ट ईमेल, टेलीग्राम, यूट्यूब, इंस्टाग्राम, व्हाट्सएप और बैकअप UPI ID/QR यहाँ से बदलें।",
    },
    {
      target: "settings-ticker",
      titleEn: "Top Scrolling Ticker Headlines",
      titleHi: "ऊपर चलने वाली हेडलाइन्स (Ticker)",
      bodyEn:
        "Add, edit, or toggle breaking news ticker items shown at the top of the site.",
      bodyHi:
        "वेबसाइट के सबसे ऊपर चलने वाली ब्रेकिंग न्यूज़ हेडलाइन्स यहाँ जोड़ें या बदलें।",
    },
    {
      target: "settings-disclaimer",
      titleEn: "Bottom Legal Disclaimer Ticker",
      titleHi: "नीचे का कानूनी अस्वीकरण टिकर",
      bodyEn:
        "Show/hide or edit the bilingual Copyright & Educational Fair Use disclaimer bar anchored at the bottom of the footer.",
      bodyHi:
        "फुटर के सबसे नीचे दिखने वाले कॉपीराइट और शैक्षिक अस्वीकरण बार को हिंदी/अंग्रेज़ी में संपादित करें या बंद/चालू करें।",
    },
    {
      target: "settings-save",
      titleEn: "Save All Site Settings",
      titleHi: "सभी सेटिंग्स सेव करें",
      bodyEn:
        "Click here to apply your social links, ticker headlines, and section visibility changes.",
      bodyHi:
        "सभी बदलावों को वेबसाइट पर लागू करने के लिए यहाँ क्लिक करें।",
    },
  ],

  security: [
    {
      target: "security-password",
      titleEn: "Change Admin Password Safely",
      titleHi: "एडमिन पासवर्ड सुरक्षित रूप से बदलें",
      bodyEn:
        "Updating your password automatically increments tokenVersion and logs out all other active admin sessions.",
      bodyHi:
        "पासवर्ड बदलने पर tokenVersion अपडेट होता है और अन्य सभी पुराने एडमिन सेशन तुरंत लॉग-आउट हो जाते हैं।",
    },
    {
      target: "security-totp",
      titleEn: "2FA / Authenticator Status",
      titleHi: "2FA / ऑथेंटिकेटर स्थिति",
      bodyEn:
        "Keep TOTP 2FA enabled so only your authenticator device can approve admin logins.",
      bodyHi:
        "TOTP 2FA हमेशा चालू रखें ताकि कोई भी बिना आपके ऑथेंटिकेटर कोड के एडमिन लॉगिन न कर सके।",
    },
    {
      target: "security-logout-all",
      titleEn: "Logout All Devices",
      titleHi: "सभी डिवाइस से लॉगआउट करें",
      bodyEn:
        "Use this button anytime to immediately revoke every active admin session across all browsers and devices.",
      bodyHi:
        "किसी भी संदेह की स्थिति में सभी ब्राउज़र और डिवाइस से तुरंत लॉगआउट करने के लिए इस बटन का उपयोग करें।",
    },
  ],
};
