import { EXAMPLE_COMMANDS, LANGUAGE_LABELS } from '../data/mockData';
import { LanguageCode } from '../types/voicebridge';

export interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
  language: LanguageCode;
  topic?: string;
}

export interface AssistantContextSnapshot {
  userName: string;
  extensionConnected: boolean;
  activeTabTitle: string;
  activeTabUrl: string;
  speechSpeed: number;
  voiceName: string;
  textSize: string;
  highContrast: boolean;
  theme: 'light' | 'dark';
  wakePhrase: string;
}

export interface AssistantRequest {
  message: string;
  language: LanguageCode;
  history: ConversationTurn[];
  context: AssistantContextSnapshot;
}

export interface AssistantResponse {
  reply: string;
  language: LanguageCode;
  topic: string;
  targetSite?: string;
  actionSummary?: string;
  requiresConfirmation?: boolean;
  isError?: boolean;
  suggestions?: string[];
  logAsActivity?: boolean;
}

export interface VoiceBridgeAIService {
  readonly mode: 'local-engine' | 'fastapi-backend';
  sendMessage(request: AssistantRequest): Promise<AssistantResponse>;
}

/**
 * Future FastAPI backend adapter (ready for drop-in replacement once backend is connected).
 */
export class FastApiAssistantProvider implements VoiceBridgeAIService {
  readonly mode = 'fastapi-backend' as const;
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  async sendMessage(request: AssistantRequest): Promise<AssistantResponse> {
    const res = await fetch(`${this.baseUrl}/api/v1/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!res.ok) {
      throw new Error(`Assistant backend returned ${res.status}`);
    }
    return (await res.json()) as AssistantResponse;
  }
}

function detectLanguageFromText(text: string, fallback: LanguageCode): LanguageCode {
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  return fallback;
}

function includesAny(text: string, terms: string[]): boolean {
  return terms.some((term) => text.includes(term));
}

function getPreviousTopic(history: ConversationTurn[]): string | undefined {
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].role === 'assistant' && history[i].topic) {
      return history[i].topic;
    }
  }
  return undefined;
}

const TOPIC_FOLLOWUPS: Record<
  string,
  {
    more: string;
    howTo: string;
    example: string;
    suggestions: string[];
  }
> = {
  accessibility: {
    more: 'Every visual and speech adjustment in Accessibility Settings applies immediately across VoiceBridge. You can scale base text up to 20px (+25%), enable pure-black High Contrast borders, turn on Reduced Motion to pause animations, and tune speaking speed between 0.75x and 2.0x.',
    howTo: 'Open Accessibility from the left sidebar to switch between Light and Dark themes, choose Standard/Large/Extra Large text, adjust speech speed, or preview the 4 available voices (Aria, Kiran, Meera, Dev).',
    example: 'For instance, if small labels feel tiring, select Large (+12.5%) text and slow speech speed to 0.85x so form readbacks feel relaxed and unhurried.',
    suggestions: ['How do I enable High Contrast?', 'Which voice supports Telugu?', 'What can VoiceBridge do?'],
  },
  forms: {
    more: 'When you ask VoiceBridge to fill a form, it scans accessible field labels (Name, Email, Phone, Address, Dates), populates verified profile data, and reads back every filled value aloud before touching any Submit button.',
    howTo: 'On a live webpage with the Chrome extension paired, say "Fill this form with my saved details" or ask here in chat to preview how fields are mapped and checked.',
    example: 'Try saying: "Fill the contact form with my saved phone number and email" or "Why did the form say there is an error?"',
    suggestions: ['How does error recovery work?', 'Does it pause before submitting?', 'Show me a Telugu form command'],
  },
  navigation: {
    more: 'VoiceBridge ignores decorative ads and repetitive sidebars by reading semantic landmarks, headings, and interactive buttons. That means you can jump directly to articles, tables, or checkout steps with plain conversational requests.',
    howTo: 'Open Voice Assistant and speak or type commands like "Summarize the main points of this webpage" or "Scroll to the appointment table".',
    example: 'You can say: "Go to my HealthConnect portal and check my next appointment" or "Read today’s important emails in my inbox".',
    suggestions: ['How does Chrome Extension connect?', 'Is it safe for banking or payments?', 'Which languages are supported?'],
  },
  languages: {
    more: 'You can switch between English, Telugu (తెలుగు), and Hindi (हिन्दी) anytime from the top language selector, Dashboard, or Accessibility Settings without restarting your session.',
    howTo: 'Click English, తెలుగు, or हिन्दी at the top of the Voice Assistant panel, or tell me which language you want to practice in.',
    example: 'In Telugu you can say "నా విద్యుత్ బిల్లు ఎంత ఉందో చెప్పండి", and in Hindi you can say "इस पेज की मुख्य जानकारी हिंदी में पढ़कर सुनाओ".',
    suggestions: ['Show me a Telugu command', 'Show me a Hindi command', 'How does Safe Actions work?'],
  },
  safety: {
    more: 'VoiceBridge separates browsing from irreversible actions. Whenever a button triggers a payment, account change, deletion, or final submission, the Safe Action guardrail pauses execution and waits for your explicit confirmation.',
    howTo: 'In Accessibility Settings, keep "Confirm Sensitive Actions Before Clicking" enabled. You can also control per-domain access on the Chrome Extension page.',
    example: 'Try typing "Submit my bill payment now" here to see how the safety confirmation button pauses before anything goes through.',
    suggestions: ['Test a safe action pause', 'How do site permissions work?', 'Tell me about error recovery'],
  },
  extension: {
    more: 'The VoiceBridge Chrome extension acts as the bridge between this Control Center and your browser tabs. It only inspects domains you explicitly mark as Allowed in Website Access Permissions.',
    howTo: 'Go to Chrome Extension in the sidebar to connect or disconnect the bridge, run a connection check, and toggle individual website permissions.',
    example: 'Right now you can leave domains like portal.healthconnect.org enabled while keeping sensitive sites paused until you need them.',
    suggestions: ['How does Safe Actions work?', 'How does smart form filling work?', 'What can VoiceBridge do?'],
  },
  overview: {
    more: 'VoiceBridge brings three pieces together: 1) this Control Center for preferences, chat, and history; 2) a Chrome extension for reading live webpages; and 3) an intelligent assistant layer (currently running locally in your browser until connected to a FastAPI backend).',
    howTo: 'Start by exploring Accessibility Settings to tune your theme and voice speed, then use this chat or the microphone button to try commands in English, Telugu, or Hindi.',
    example: 'Ask me: "How can VoiceBridge help someone with a hand injury?" or "What happens if a form shows an error?"',
    suggestions: ['How does smart form filling work?', 'How does Safe Actions work?', 'Which languages do you support?'],
  },
};

export class LocalConversationalEngine implements VoiceBridgeAIService {
  readonly mode = 'local-engine' as const;

  async sendMessage(request: AssistantRequest): Promise<AssistantResponse> {
    const raw = request.message.trim();
    const firstName = request.context.userName.split(' ')[0] || 'there';
    const lang = detectLanguageFromText(raw, request.language);
    const lower = raw.toLowerCase();
    const prevTopic = getPreviousTopic(request.history);

    // Simulated latency handled gently by caller; small async tick preserves Promise contract
    await Promise.resolve();

    if (!raw) {
      return {
        reply: 'It looks like that message was empty. Type a question or tap one of the suggestions below and I will be happy to help!',
        language: lang,
        topic: prevTopic ?? 'overview',
        isError: true,
        suggestions: ['What can VoiceBridge do?', 'How do I use voice commands?'],
      };
    }

    // 1. Explicit error recovery simulation trigger
    if (
      includesAny(lower, ['test error', 'simulate error', 'trigger error', 'error state'])
    ) {
      return {
        reply:
          'Simulated error recovery triggered! When a real webpage has a missing field or expired session, VoiceBridge pauses safely, explains what went wrong in plain language, and suggests your next step before returning to ready mode.',
        language: lang,
        topic: 'forms',
        isError: true,
        actionSummary: 'Simulated error recovery flow',
        suggestions: ['Why did the form say there is an error?', 'How does Safe Actions work?'],
      };
    }

    // 2. Exact match with example command library
    const matchedExample = EXAMPLE_COMMANDS.find(
      (c) => c.command.toLowerCase() === lower
    );
    if (matchedExample) {
      return {
        reply: matchedExample.simulatedResponse,
        language: matchedExample.language,
        topic: matchedExample.category.toLowerCase().includes('form') ? 'forms' : 'navigation',
        targetSite: matchedExample.targetSite,
        actionSummary: matchedExample.actionSummary,
        requiresConfirmation: matchedExample.requiresConfirmation,
        logAsActivity: true,
        suggestions: ['Tell me more', 'How does Safe Actions work?'],
      };
    }

    // 3. Greetings & Conversational Rapport
    if (
      /^(hi|hello|hey|hii+|good morning|good afternoon|good evening|namaste|namaskaram|hola)\b/.test(
        lower
      ) ||
      includesAny(raw, ['నమస్కారం', 'హలో', 'नमस्ते', 'हेलो'])
    ) {
      if (lang === 'te') {
        return {
          reply: `నమస్కారం ${firstName}! నేను మీ VoiceBridge సహాయకుడిని. వాయిస్ నావిగేషన్, ఫారమ్ ఫిల్లింగ్, లేదా యాక్సెసిబిలిటీ సెట్టింగ్స్ గురించి నన్ను ఏదైనా అడగండి.`,
          language: 'te',
          topic: 'overview',
          suggestions: [
            'నా విద్యుత్ బిల్లు ఎంత ఉందో చెప్పండి',
            'Which languages do you support?',
            'What can VoiceBridge do?',
          ],
        };
      }
      if (lang === 'hi') {
        return {
          reply: `नमस्ते ${firstName}! मैं आपका VoiceBridge सहायक हूँ। आप मुझसे वॉइस नेविगेशन, स्मार्ट फॉर्म भरने, या एक्सेसिबिलिटी सेटिंग्स के बारे में कोई भी सवाल पूछ सकते हैं।`,
          language: 'hi',
          topic: 'overview',
          suggestions: [
            'इस पेज की मुख्य जानकारी हिंदी में पढ़कर सुनाओ',
            'Which languages do you support?',
            'What can VoiceBridge do?',
          ],
        };
      }
      return {
        reply: `Hi ${firstName}! I am your VoiceBridge companion. You can ask me how VoiceBridge works, test voice commands, customize accessibility settings, or check how safe actions protect your browsing. What would you like help with today?`,
        language: 'en',
        topic: 'overview',
        suggestions: [
          'What can VoiceBridge do?',
          'How does smart form filling work?',
          'How do I enable Light Mode?',
        ],
      };
    }

    if (includesAny(lower, ['how are you', 'how r u', "how's it going", 'doing today'])) {
      return {
        reply: `I am doing great, ${firstName}, and ready to help! Right now your workspace is set to ${LANGUAGE_LABELS[request.language].name} with ${request.context.voiceName} at ${request.context.speechSpeed.toFixed(2)}x speed. Want to try a command or adjust any setting?`,
        language: lang,
        topic: prevTopic ?? 'overview',
        suggestions: ['What are my current settings?', 'Try a page summary command', 'Which languages do you support?'],
      };
    }

    if (includesAny(lower, ['who are you', 'what are you', 'your name'])) {
      return {
        reply:
          'I am the VoiceBridge AI Assistant — your friendly guide for hands-free web navigation, page reading, form assistance, and accessibility controls. Right now I am running on a local frontend conversational engine while our FastAPI AI backend is prepared for future connection.',
        language: lang,
        topic: 'overview',
        suggestions: ['What can VoiceBridge do?', 'Are you connected to a backend?', 'Which languages do you support?'],
      };
    }

    if (includesAny(lower, ['thank you', 'thanks', 'thx', 'appreciated', 'ధన్యవాదాలు', 'धन्यवाद'])) {
      return {
        reply: `You are very welcome, ${firstName}! Let me know anytime you want to explore another feature, change your accessibility preferences, or test a voice command.`,
        language: lang,
        topic: prevTopic ?? 'overview',
        suggestions: ['What else can you help with?', 'Show example commands'],
      };
    }

    // 4. Honest AI Backend / Architecture Status Questions
    if (
      includesAny(lower, [
        'real ai',
        'external ai',
        'ai api',
        'live ai',
        'backend',
        'fastapi',
        'openai',
        'gpt',
        'chatgpt',
        'gemini',
        'llm',
        'api connected',
        'offline',
        'ai model',
      ])
    ) {
      return {
        reply:
          'Right now I am powered by VoiceBridge’s local frontend conversational engine—no external AI API or FastAPI backend is connected in this preview yet. However, the chat and voice layers are cleanly separated behind a service interface so plugging in a FastAPI AI backend later is seamless.',
        language: lang,
        topic: 'overview',
        suggestions: ['What can VoiceBridge do?', 'How does Chrome Extension connect?', 'How does Safe Actions work?'],
      };
    }

    // 5. Context-aware Follow-Ups (referring back to prevTopic)
    if (
      prevTopic &&
      TOPIC_FOLLOWUPS[prevTopic] &&
      includesAny(lower, [
        'tell me more',
        'more detail',
        'more details',
        'explain more',
        'elaborate',
        'go on',
        'continue',
      ])
    ) {
      const info = TOPIC_FOLLOWUPS[prevTopic];
      return {
        reply: info.more,
        language: lang,
        topic: prevTopic,
        suggestions: info.suggestions,
      };
    }

    if (
      prevTopic &&
      TOPIC_FOLLOWUPS[prevTopic] &&
      includesAny(lower, [
        'how do i',
        'how to enable',
        'how to use',
        'how does that work',
        'where is that',
        'where do i',
        'enable it',
        'turn it on',
      ]) &&
      lower.length < 48
    ) {
      const info = TOPIC_FOLLOWUPS[prevTopic];
      return {
        reply: info.howTo,
        language: lang,
        topic: prevTopic,
        suggestions: info.suggestions,
      };
    }

    if (
      prevTopic &&
      TOPIC_FOLLOWUPS[prevTopic] &&
      includesAny(lower, ['example', 'show me', 'for instance', 'like what', 'sample'])
    ) {
      const info = TOPIC_FOLLOWUPS[prevTopic];
      return {
        reply: info.example,
        language: lang,
        topic: prevTopic,
        suggestions: info.suggestions,
      };
    }

    // 6. General "What is VoiceBridge / What can you do / How does it work"
    if (
      includesAny(lower, [
        'what is voicebridge',
        'what can voicebridge',
        'what can you do',
        'how does voicebridge',
        'how does it work',
        'features',
        'capabilities',
        'what else',
      ]) ||
      lower === 'help'
    ) {
      return {
        reply:
          'VoiceBridge helps you browse websites hands-free using natural speech or chat. It supports 6 core capabilities: Voice Navigation, AI Page Summaries, Smart Form Filling, Multilingual support (English, Telugu, Hindi), Safe Action confirmations, and Plain-Language Error Recovery. Which one would you like to explore?',
        language: lang,
        topic: 'overview',
        suggestions: [
          'How does smart form filling work?',
          'How does Safe Actions work?',
          'Which languages do you support?',
        ],
      };
    }

    // 7. Current Settings Inspection
    if (includesAny(lower, ['my settings', 'current settings', 'what speed', 'what theme'])) {
      return {
        reply: `Here is your active setup: Theme is ${request.context.theme} mode, text size is ${request.context.textSize}, High Contrast is ${request.context.highContrast ? 'enabled' : 'off'}, language is ${LANGUAGE_LABELS[request.language].name}, voice is ${request.context.voiceName} at ${request.context.speechSpeed.toFixed(2)}x, and your Chrome bridge is ${request.context.extensionConnected ? 'connected' : 'paused'}.`,
        language: lang,
        topic: 'accessibility',
        suggestions: ['How do I change speech speed?', 'How do I enable High Contrast?', 'Tell me more'],
      };
    }

    // 8. Accessibility & Visual/Audio Customization Questions
    if (
      includesAny(lower, [
        'accessibility',
        'text size',
        'font size',
        'high contrast',
        'reduced motion',
        'speech speed',
        'dark mode',
        'light mode',
        'theme',
        'wake word',
        'wake phrase',
        'blind',
        'visual impairment',
        'low vision',
        'injury',
        'mobility',
        'elder',
        'grandmother',
        'grandparent',
      ]) ||
      /\b(voice|voices)\b/.test(lower)
    ) {
      if (includesAny(lower, ['high contrast', 'contrast'])) {
        return {
          reply:
            'High Contrast mode turns surfaces pure black with bright white text, stronger borders, and sharper keyboard focus outlines. You can toggle it anytime on the Accessibility page under "Display, Contrast & Motion".',
          language: lang,
          topic: 'accessibility',
          suggestions: ['How do I change text size?', 'What are my current settings?', 'Tell me more'],
        };
      }
      if (includesAny(lower, ['speed', 'faster', 'slower', 'pace', 'aria', 'kiran', 'meera', 'dev'])) {
        return {
          reply: `You are currently using ${request.context.voiceName} at ${request.context.speechSpeed.toFixed(2)}x speed. Visit Accessibility in the sidebar to slide speed anywhere from 0.75x (deliberate) to 2.0x (rapid) and preview all 4 voices.`,
          language: lang,
          topic: 'accessibility',
          suggestions: ['How do I enable High Contrast?', 'Which languages do you support?', 'Tell me more'],
        };
      }
      if (includesAny(lower, ['light mode', 'dark mode', 'theme'])) {
        return {
          reply: `You are currently in ${request.context.theme} mode. Click the Sun/Moon icon in the top navigation bar or switch themes inside Accessibility Settings whenever you want a bright soft-lavender light mode or deep navy dark mode.`,
          language: lang,
          topic: 'accessibility',
          suggestions: ['What are my current settings?', 'How do I enable High Contrast?'],
        };
      }
      return {
        reply:
          'VoiceBridge is designed for people with visual impairments, mobility limitations, temporary hand injuries, and anyone overwhelmed by complex websites. It combines adjustable text scaling, high contrast, reduced motion, customizable speech speed, and plain-language page reading.',
        language: lang,
        topic: 'accessibility',
        suggestions: ['Tell me more', 'How does smart form filling work?', 'How does Safe Actions work?'],
      };
    }

    // 8. Languages & Multilingual Support
    if (
      includesAny(lower, [
        'language',
        'languages',
        'telugu',
        'hindi',
        'english',
        'multilingual',
        'translate',
        'తెలుగు',
        'हिन्दी',
      ])
    ) {
      if (includesAny(lower, ['telugu', 'తెలుగు']) && includesAny(lower, ['example', 'show', 'command', 'phrase'])) {
        return {
          reply:
            'Here are two Telugu commands you can test right now: "నా విద్యుత్ బిల్లు ఎంత ఉందో చెప్పండి" (check electricity bill) or "ఈ ఫారమ్‌లో నా పేరు మరియు ఇమెయిల్ నింపండి" (fill name & email in a form).',
          language: 'te',
          topic: 'languages',
          suggestions: ['నా విద్యుత్ బిల్లు ఎంత ఉందో చెప్పండి', 'Show me a Hindi command'],
        };
      }
      if (includesAny(lower, ['hindi', 'हिन्दी']) && includesAny(lower, ['example', 'show', 'command', 'phrase'])) {
        return {
          reply:
            'Here are two Hindi commands you can test right now: "इस पेज की मुख्य जानकारी हिंदी में पढ़कर सुनाओ" (summarize this page) or "मेरा अपॉइंटमेंट कन्फर्म करने से पहले विवरण जांचें" (verify appointment before confirming).',
          language: 'hi',
          topic: 'languages',
          suggestions: ['इस पेज की मुख्य जानकारी हिंदी में पढ़कर सुनाओ', 'Show me a Telugu command'],
        };
      }
      return {
        reply:
          'VoiceBridge supports English, Telugu (తెలుగు), and Hindi (हिन्दी). You can switch your preferred language right above this chat, on the Dashboard, or in Accessibility Settings—and I also recognize Telugu or Hindi scripts automatically when you type them.',
        language: lang,
        topic: 'languages',
        suggestions: ['Show me a Telugu command', 'Show me a Hindi command', 'Tell me more'],
      };
    }

    // 9. Smart Form Filling & Validation Error Recovery
    if (
      includesAny(lower, [
        'form',
        'forms',
        'autofill',
        'fill',
        'validation',
        'error recovery',
        'fix error',
        'postal',
      ]) &&
      !includesAny(lower, ['contact form', 'fill the', 'fill my'])
    ) {
      return {
        reply:
          'Smart Form Assistance identifies input labels (name, email, phone, address, dates), fills them accurately from your saved profile, reads entries back aloud, and diagnoses validation alerts in plain language if a website rejects a field.',
        language: lang,
        topic: 'forms',
        suggestions: ['Why did the form say there is an error?', 'Does it pause before submitting?', 'Tell me more'],
      };
    }

    // 10. Safe Actions & Security Guardrails
    if (
      includesAny(lower, [
        'safe action',
        'safe actions',
        'safety',
        'guardrail',
        'confirm',
        'privacy',
        'secure',
        'bank',
        'payment',
        'accidental',
      ]) &&
      !includesAny(lower, ['pay ', 'submit ', 'book '])
    ) {
      return {
        reply:
          'Safe Actions automatically pause before high-stakes steps—like payments, sending forms, or deleting items—so nothing happens from a misheard word. You stay in control with a clear confirmation prompt.',
        language: lang,
        topic: 'safety',
        suggestions: ['Test a safe action pause', 'How do site permissions work?', 'Tell me more'],
      };
    }

    // 11. Chrome Extension & Site Permissions
    if (
      includesAny(lower, ['extension', 'chrome', 'browser', 'permission', 'permissions', 'pair', 'connect'])
    ) {
      return {
        reply: `Your Chrome Extension bridge is currently ${
          request.context.extensionConnected ? 'connected' : 'disconnected'
        } (active tab: ${request.context.activeTabTitle}). You can manage which websites VoiceBridge is allowed to inspect anytime on the Chrome Extension page.`,
        language: lang,
        topic: 'extension',
        suggestions: ['Tell me more', 'How does Safe Actions work?', 'What can VoiceBridge do?'],
      };
    }

    // 13. Simulated Browser Commands / Interactive Actions
    const isSensitive =
      includesAny(lower, [
        'pay',
        'submit',
        'confirm',
        'book',
        'send',
        'delete',
        'test a safe action',
        'చెల్లిం',
        'సబ్మిట్',
        'सबमिट',
        'भेज',
      ]);

    if (lang === 'te') {
      return {
        reply: isSensitive
          ? `మీ ఆదేశం "${raw}" ప్రకారం వివరాలు సిద్ధంగా ఉన్నాయి. భద్రతా తనిఖీ కోసం తుది క్లిక్ ముందు ఆపాను. కొనసాగించడానికి దిగువన నిర్ధారించండి.`
          : `మీ సందేశం "${raw}" అర్థమైంది. యాక్టివ్ Chrome ట్యాబ్ (${request.context.activeTabTitle}) లో సంబంధిత సమాచారాన్ని గుర్తించి స్పష్టంగా వివరిస్తున్నాను.`,
        language: 'te',
        topic: isSensitive ? 'safety' : 'navigation',
        targetSite: 'portal.healthconnect.org',
        actionSummary: isSensitive
          ? 'Telugu safe-action check · Awaiting confirmation'
          : 'Processed Telugu request',
        requiresConfirmation: isSensitive,
        logAsActivity: true,
        suggestions: ['Tell me more', 'What can VoiceBridge do?'],
      };
    }

    if (lang === 'hi') {
      return {
        reply: isSensitive
          ? `आपके आदेश "${raw}" के अनुसार विवरण तैयार कर दिए गए हैं। सुरक्षा जांच के लिए मैंने सबमिट करने से पहले रोक दिया है। आगे बढ़ने के लिए नीचे पुष्टि करें।`
          : `आपका संदेश "${raw}" समझ आ गया है। मैंने सक्रिय Chrome टैब (${request.context.activeTabTitle}) के संदर्भ के आधार पर मुख्य जानकारी तैयार कर ली है।`,
        language: 'hi',
        topic: isSensitive ? 'safety' : 'navigation',
        targetSite: 'citizenservices.gov/portal',
        actionSummary: isSensitive
          ? 'Hindi safe-action check · Awaiting confirmation'
          : 'Processed Hindi request',
        requiresConfirmation: isSensitive,
        logAsActivity: true,
        suggestions: ['Tell me more', 'What can VoiceBridge do?'],
      };
    }

    if (includesAny(lower, ['summarize', 'summary', 'read this', 'read page', 'main points'])) {
      return {
        reply: `Simulated page summary for ${request.context.activeTabTitle}: The main section shows upcoming appointment slots, 3 required contact inputs, and a final confirmation step—with navigation banners and clutter skipped.`,
        language: 'en',
        topic: 'navigation',
        targetSite: 'portal.healthconnect.org/appointments',
        actionSummary: 'Extracted & summarized main page content',
        logAsActivity: true,
        suggestions: ['How does smart form filling work?', 'Tell me more'],
      };
    }

    if (includesAny(lower, ['error', 'why did', 'broken', 'fix', 'not working'])) {
      return {
        reply:
          'I checked the simulated form validation alert: the "Postal Code" field expects 6 digits without spaces, and "Preferred Date" cannot fall on a Sunday. Say "Autofill phone and date" or ask me how error recovery works for details.',
        language: 'en',
        topic: 'forms',
        targetSite: 'benefits.workplace.io/claim',
        actionSummary: 'Diagnosed form validation issue',
        logAsActivity: true,
        suggestions: ['Tell me more', 'How does Safe Actions work?'],
      };
    }

    if (isSensitive) {
      return {
        reply: `I prepared the requested action ("${raw}") in the simulated browser workspace and paused at the Safe Action guardrail before finalizing. Click "Confirm Action" below if you would like to complete it.`,
        language: 'en',
        topic: 'safety',
        targetSite: 'cityutility.gov/checkout',
        actionSummary: 'Safe Action pause active · Waiting for approval',
        requiresConfirmation: true,
        logAsActivity: true,
        suggestions: ['Why did it pause?', 'How do site permissions work?'],
      };
    }

    if (includesAny(lower, ['appointment', 'doctor', 'health', 'bill', 'email', 'inbox', 'scroll', 'click', 'open'])) {
      return {
        reply: `In simulated browser mode (${request.context.activeTabTitle}), I mapped "${raw}" to the page's accessible controls and verified there are no blocking dialogs or missing required fields.`,
        language: 'en',
        topic: 'navigation',
        targetSite: 'portal.healthconnect.org',
        actionSummary: 'Simulated webpage navigation action',
        logAsActivity: true,
        suggestions: ['How does Chrome Extension connect?', 'How does Safe Actions work?'],
      };
    }

    // 14. Thoughtful Conversational Fallback referencing actual user prompt
    return {
      reply: `I read your message ("${raw}"). As VoiceBridge’s local assistant, I can help you navigate webpages hands-free, fill forms safely, recover from form errors, or explain any accessibility feature in English, Telugu, or Hindi. Which part would you like to dive into?`,
      language: lang,
      topic: prevTopic ?? 'overview',
      suggestions: [
        'What can VoiceBridge do?',
        'How does smart form filling work?',
        'What are my current settings?',
      ],
    };
  }
}

export const aiAssistantService: VoiceBridgeAIService = new LocalConversationalEngine();
