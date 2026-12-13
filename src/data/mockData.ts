import {
  AccessibilitySettings,
  ActivityRecord,
  ExampleCommand,
  ExtensionState,
  LanguageCode,
  NotificationSettings,
  SecuritySession,
  UserProfile,
  VoiceMessage,
} from '../types/voicebridge';

export const LANGUAGE_LABELS: Record<LanguageCode, { name: string; nativeName: string; short: string }> = {
  en: { name: 'English', nativeName: 'English', short: 'EN' },
  te: { name: 'Telugu', nativeName: 'తెలుగు', short: 'TE' },
  hi: { name: 'Hindi', nativeName: 'हिन्दी', short: 'HI' },
};

export const VOICE_OPTIONS = [
  {
    id: 'aria',
    name: 'Aria',
    tone: 'Clear & Natural',
    languages: ['English', 'Hindi'],
    sample: 'Hello! I am Aria, ready to help you browse safely and hands-free.',
  },
  {
    id: 'kiran',
    name: 'Kiran',
    tone: 'Warm Multilingual',
    languages: ['English', 'Telugu', 'Hindi'],
    sample: 'Namaskaram! I can read pages, fill forms, and navigate in Telugu, Hindi, or English.',
  },
  {
    id: 'meera',
    name: 'Meera',
    tone: 'Crisp & Calm',
    languages: ['English', 'Telugu'],
    sample: 'Ready whenever you are. Speak a command and I will guide every step clearly.',
  },
  {
    id: 'dev',
    name: 'Dev',
    tone: 'Steady Baritone',
    languages: ['English', 'Hindi'],
    sample: 'VoiceBridge active. Every sensitive web action will pause for your confirmation.',
  },
];

export const DEFAULT_USER: UserProfile = {
  id: 'usr_ananya_01',
  name: 'Ananya Rao',
  email: 'ananya.rao@voicebridge.app',
  role: 'Product Accessibility Member',
  accessibilityProfile: 'Hands-Free Navigation & Screen Context',
  joinedDate: 'March 2026',
};

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  theme: 'dark',
  speechSpeed: 1.0,
  voiceId: 'kiran',
  textSize: 'standard',
  highContrast: false,
  reducedMotion: false,
  preferredLanguage: 'en',
  wakeWordEnabled: true,
  wakePhrase: 'Hey VoiceBridge',
  autoReadPageAlerts: true,
  confirmSensitiveActions: true,
  autoSpeakResponses: false,
};

export const DEFAULT_EXTENSION_STATE: ExtensionState = {
  isConnected: true,
  isConnecting: false,
  version: '2.4.1',
  browserName: 'Google Chrome',
  browserVersion: '134.0.6998',
  osName: 'macOS Sequoia',
  activeTabTitle: 'National Health Portal — Appointment Booking',
  activeTabUrl: 'https://portal.healthconnect.org/appointments',
  lastHeartbeat: 'Just now',
  sitePermissions: [
    { domain: 'mail.google.com', label: 'Webmail & Inbox', enabled: true, lastActive: '14 mins ago' },
    { domain: 'portal.healthconnect.org', label: 'Healthcare Appointments', enabled: true, lastActive: 'Just now' },
    { domain: 'cityutility.gov', label: 'Municipal Bill Pay', enabled: true, lastActive: 'Yesterday' },
    { domain: 'github.com', label: 'Code Repositories', enabled: false, lastActive: '3 days ago' },
  ],
};

export const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  taskFailureAlerts: true,
  extensionDisconnectAlerts: true,
  weeklyUsageDigest: true,
  safetyConfirmationReminders: true,
  productUpdates: false,
};

export const INITIAL_SESSIONS: SecuritySession[] = [
  {
    id: 'sess_1',
    device: 'Chrome 134 on macOS Sequoia',
    location: 'Hyderabad, India',
    lastActive: 'Active now',
    current: true,
  },
  {
    id: 'sess_2',
    device: 'Chrome 133 on Windows 11 Desktop',
    location: 'Hyderabad, India',
    lastActive: '2 days ago',
    current: false,
  },
];

export const INITIAL_ACTIVITIES: ActivityRecord[] = [
  {
    id: 'act_101',
    command: 'Open my health portal and fill out the follow-up appointment form for Tuesday morning',
    summary: 'Navigated to HealthConnect portal, filled patient contact details, and paused before final submit for confirmation.',
    website: 'HealthConnect Portal',
    url: 'https://portal.healthconnect.org/appointments',
    category: 'Form Assistance',
    language: 'en',
    status: 'completed',
    date: 'Dec 13, 2026',
    time: '09:42 AM',
    durationSeconds: 6.4,
    steps: [
      { stepNumber: 1, label: 'Opened Bookmarked Portal', detail: 'Loaded portal.healthconnect.org/appointments in active Chrome tab.', outcome: 'success' },
      { stepNumber: 2, label: 'Detected Form Fields', detail: 'Mapped 5 accessible form inputs including preferred date and time slot.', outcome: 'success' },
      { stepNumber: 3, label: 'Populated Tuesday 10:00 AM', detail: 'Entered Tuesday slot and verified contact phone number.', outcome: 'success' },
      { stepNumber: 4, label: 'Safety Pause & Confirm', detail: 'User confirmed submission verbally before clicking Confirm Appointment.', outcome: 'success' },
    ],
  },
  {
    id: 'act_102',
    command: 'నా విద్యుత్ బిల్లు వివరాలను చదివి వినిపించు (Read out my electricity bill details)',
    summary: 'Located billing summary table on CityUtility and read due date and amount aloud in Telugu.',
    website: 'CityUtility Billing',
    url: 'https://cityutility.gov/billing/summary',
    category: 'Multilingual',
    language: 'te',
    status: 'completed',
    date: 'Dec 13, 2026',
    time: '08:15 AM',
    durationSeconds: 3.8,
    steps: [
      { stepNumber: 1, label: 'Parsed Telugu Intent', detail: 'Recognized Telugu request to summarize electricity bill statement.', outcome: 'success' },
      { stepNumber: 2, label: 'Extracted Billing Table', detail: 'Read amount due ($68.40) and due date (Dec 20, 2026).', outcome: 'success' },
      { stepNumber: 3, label: 'Spoke Summary in Telugu', detail: 'Delivered clear spoken summary via Kiran voice at 1.0x speed.', outcome: 'success' },
    ],
  },
  {
    id: 'act_103',
    command: 'Submit the municipal tax payment now',
    summary: 'Task paused at payment confirmation gate and timed out waiting for explicit verbal authorization.',
    website: 'CityUtility Billing',
    url: 'https://cityutility.gov/pay/confirm',
    category: 'Safe Action',
    language: 'en',
    status: 'interrupted',
    date: 'Dec 12, 2026',
    time: '06:20 PM',
    durationSeconds: 18.2,
    errorReason: 'Safety guardrail paused financial transaction; user closed browser tab before verbal confirmation.',
    steps: [
      { stepNumber: 1, label: 'Identified Payment Action', detail: 'Detected sensitive financial button "Authorize $142.00 Payment".', outcome: 'success' },
      { stepNumber: 2, label: 'Triggered Safety Prompt', detail: 'Requested explicit verbal confirmation before proceeding.', outcome: 'warning' },
      { stepNumber: 3, label: 'Tab Closed During Wait', detail: 'Active tab closed after 18s; no payment was submitted.', outcome: 'warning' },
    ],
  },
  {
    id: 'act_104',
    command: 'मेरे इनबॉक्स में आज के ज़रूरी ईमेल पढ़ो (Read today’s important emails in my inbox)',
    summary: 'Filtered primary inbox by today’s date and summarized 3 unread messages in Hindi.',
    website: 'Webmail Inbox',
    url: 'https://mail.google.com/mail/u/0/#inbox',
    category: 'Reading',
    language: 'hi',
    status: 'completed',
    date: 'Dec 12, 2026',
    time: '03:11 PM',
    durationSeconds: 4.5,
    steps: [
      { stepNumber: 1, label: 'Scanned Inbox List', detail: 'Identified 3 unread messages received today.', outcome: 'success' },
      { stepNumber: 2, label: 'Prioritized Senders', detail: 'Ordered messages from Dr. Sharma, HR Benefits, and Metro Transit.', outcome: 'success' },
      { stepNumber: 3, label: 'Read Summaries in Hindi', detail: 'Spoke subject lines and key action items clearly.', outcome: 'success' },
    ],
  },
  {
    id: 'act_105',
    command: 'Click the Export CSV button on the quarterly report',
    summary: 'Could not locate an active Export CSV control because the page session had expired.',
    website: 'Employer Benefits Portal',
    url: 'https://benefits.workplace.io/reports',
    category: 'Navigation',
    language: 'en',
    status: 'failed',
    date: 'Dec 11, 2026',
    time: '04:55 PM',
    durationSeconds: 2.9,
    errorReason: 'Target control hidden behind sign-in redirect. Error recovery suggested signing back in first.',
    steps: [
      { stepNumber: 1, label: 'Inspected Page DOM', detail: 'Searched accessible buttons and links for "Export CSV".', outcome: 'warning' },
      { stepNumber: 2, label: 'Detected Session Redirect', detail: 'Page redirected to /session-expired login screen.', outcome: 'error' },
      { stepNumber: 3, label: 'Offered Recovery Guidance', detail: 'Informed user verbally that sign-in is required before exporting.', outcome: 'success' },
    ],
  },
  {
    id: 'act_106',
    command: 'Scroll down to the accessible seating section and select two aisle seats',
    summary: 'Scrolled to seating layout, filtered accessible aisle options, and highlighted rows B4 and B5.',
    website: 'Civic Concert Hall',
    url: 'https://tickets.civicconcert.org/seating',
    category: 'Navigation',
    language: 'en',
    status: 'completed',
    date: 'Dec 11, 2026',
    time: '11:30 AM',
    durationSeconds: 5.1,
    steps: [
      { stepNumber: 1, label: 'Scrolled to Section Map', detail: 'Located accessible seating landmark region.', outcome: 'success' },
      { stepNumber: 2, label: 'Selected Two Aisle Seats', detail: 'Marked seats B4 and B5 and read total price aloud.', outcome: 'success' },
    ],
  },
  {
    id: 'act_107',
    command: 'Summarize this privacy policy page in three bullet points',
    summary: 'Condensed a 4,200-word legal page into three plain-language takeaways.',
    website: 'CloudDrive Terms',
    url: 'https://clouddrive.example/privacy',
    category: 'Reading',
    language: 'en',
    status: 'completed',
    date: 'Dec 10, 2026',
    time: '02:05 PM',
    durationSeconds: 3.2,
    steps: [
      { stepNumber: 1, label: 'Extracted Main Article', detail: 'Ignored navigation chrome and read core privacy clauses.', outcome: 'success' },
      { stepNumber: 2, label: 'Spoke 3-Point Summary', detail: 'Covered data retention, opt-out links, and third-party sharing.', outcome: 'success' },
    ],
  },
  {
    id: 'act_108',
    command: 'ఫారమ్‌లో నా చిరునామా వివరాలను నింపు (Fill my address details in the form)',
    summary: 'Autofilled saved street address, city, and postal code with screen confirmation.',
    website: 'Library Card Renewal',
    url: 'https://citylibrary.org/renew',
    category: 'Form Assistance',
    language: 'te',
    status: 'completed',
    date: 'Dec 09, 2026',
    time: '05:18 PM',
    durationSeconds: 4.1,
    steps: [
      { stepNumber: 1, label: 'Matched Address Fields', detail: 'Mapped 4 postal fields using semantic aria-labels.', outcome: 'success' },
      { stepNumber: 2, label: 'Verified & Paused', detail: 'Confirmed populated address back to user in Telugu.', outcome: 'success' },
    ],
  },
];

export const EXAMPLE_COMMANDS: ExampleCommand[] = [
  {
    id: 'cmd_en_1',
    language: 'en',
    category: 'Navigation',
    command: 'Go to my HealthConnect portal and check my next appointment',
    simulatedResponse:
      'Opened HealthConnect Appointments. Your next visit with Dr. Lin is scheduled for Tuesday, December 15 at 10:00 AM. Would you like me to read the preparation instructions?',
    targetSite: 'portal.healthconnect.org',
    actionSummary: 'Opened portal & read upcoming schedule',
  },
  {
    id: 'cmd_en_2',
    language: 'en',
    category: 'Form Assistance',
    command: 'Fill the contact form with my saved phone number and email',
    simulatedResponse:
      'I found 3 fields: Full Name, Email, and Phone Number. I have filled them with your profile details and highlighted the "Send Inquiry" button. Say "Confirm send" when you are ready.',
    targetSite: 'citylibrary.org/contact',
    actionSummary: 'Filled 3 form fields · Waiting for confirmation',
    requiresConfirmation: true,
  },
  {
    id: 'cmd_en_3',
    language: 'en',
    category: 'Reading',
    command: 'Summarize the main points of this webpage and skip the sidebar ads',
    simulatedResponse:
      'Reading main article content only: 1) Transit pass renewals open online through December 31. 2) Senior and disability passes renew automatically with no fee. 3) Digital passes sync to mobile wallets within 10 minutes.',
    targetSite: 'metrotransit.gov/updates',
    actionSummary: 'Extracted article & spoke 3 key points',
  },
  {
    id: 'cmd_en_4',
    language: 'en',
    category: 'Error Recovery',
    command: 'Why did the form say there is an error?',
    simulatedResponse:
      'I checked the form validation alert: the "Postal Code" field expects 6 digits without spaces, and "Preferred Date" cannot be a Sunday. Say "Fix postal code" and I will format it automatically.',
    targetSite: 'benefits.workplace.io/claim',
    actionSummary: 'Diagnosed 2 form validation issues',
  },
  {
    id: 'cmd_te_1',
    language: 'te',
    category: 'Multilingual',
    command: 'నా విద్యుత్ బిల్లు ఎంత ఉందో చెప్పండి',
    translationNote: 'Tell me how much my electricity bill is',
    simulatedResponse:
      'మీ డిసెంబర్ నెల విద్యుత్ బిల్లు ₹1,480గా ఉంది. చివరి తేదీ డిసెంబర్ 20. మీరు ఇప్పుడే బిల్లు చెల్లించాలనుకుంటే "చెల్లింపు ప్రారంభించు" అని చెప్పండి.',
    targetSite: 'cityutility.gov/billing',
    actionSummary: 'Read Telugu billing summary · ₹1,480 due Dec 20',
  },
  {
    id: 'cmd_te_2',
    language: 'te',
    category: 'Form Assistance',
    command: 'ఈ ఫారమ్‌లో నా పేరు మరియు ఇమెయిల్ నింపండి',
    translationNote: 'Fill my name and email in this form',
    simulatedResponse:
      'ఫారమ్‌లోని పేరు (Ananya Rao) మరియు ఇమెయిల్ వివరాలను సురక్షితంగా నింపాను. సబ్మిట్ చేయడానికి ముందు "నిర్ధారించు" అని చెప్పండి.',
    targetSite: 'portal.healthconnect.org/profile',
    actionSummary: 'Filled Name & Email in Telugu mode',
    requiresConfirmation: true,
  },
  {
    id: 'cmd_hi_1',
    language: 'hi',
    category: 'Reading',
    command: 'इस पेज की मुख्य जानकारी हिंदी में पढ़कर सुनाओ',
    translationNote: 'Read the main information on this page in Hindi',
    simulatedResponse:
      'इस पृष्ठ का सारांश: 1) ऑनलाइन आवेदन की अंतिम तिथि 24 दिसंबर है। 2) सभी सहायक दस्तावेज़ PDF प्रारूप में अपलोड किए जा सकते हैं। 3) सहायता के लिए टोल-फ्री हेल्पलाइन सुबह 9 से शाम 6 बजे तक उपलब्ध है।',
    targetSite: 'citizenservices.gov/guidelines',
    actionSummary: 'Summarized page in Hindi',
  },
  {
    id: 'cmd_hi_2',
    language: 'hi',
    category: 'Safe Action',
    command: 'मेरा अपॉइंटमेंट कन्फर्म करने से पहले विवरण जांचें',
    translationNote: 'Verify details before confirming my appointment',
    simulatedResponse:
      'कृपया जांचें: डॉक्टर मीरा नायर, तारीख 16 दिसंबर, समय सुबह 11:30 बजे। सुरक्षा जांच के लिए मैंने अभी सबमिट नहीं किया है। आगे बढ़ने के लिए "हाँ, कन्फर्म करें" बोलें।',
    targetSite: 'portal.healthconnect.org/confirm',
    actionSummary: 'Safety check ready · Awaiting confirmation',
    requiresConfirmation: true,
  },
];

export const INITIAL_MESSAGES: VoiceMessage[] = [
  {
    id: 'msg_welcome_1',
    sender: 'assistant',
    text: 'Hi! I am your VoiceBridge assistant. Ask me anything about voice navigation, smart form filling, accessibility settings, supported languages (English, Telugu, Hindi), or try a browser command below.',
    language: 'en',
    timestamp: 'Just now',
    suggestions: [
      'What can VoiceBridge do?',
      'How does smart form filling work?',
      'Which languages do you support?',
    ],
  },
];

export const WEEKLY_USAGE_DATA = [
  { day: 'Mon', completed: 14, total: 15 },
  { day: 'Tue', completed: 19, total: 20 },
  { day: 'Wed', completed: 12, total: 14 },
  { day: 'Thu', completed: 23, total: 24 },
  { day: 'Fri', completed: 18, total: 19 },
  { day: 'Sat', completed: 9, total: 10 },
  { day: 'Sun', completed: 16, total: 16 },
];
