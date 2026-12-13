export type LanguageCode = 'en' | 'te' | 'hi';

export type ThemeMode = 'light' | 'dark';

export type ActivityStatus = 'completed' | 'failed' | 'interrupted';

export type TextSizeOption = 'standard' | 'large' | 'extra-large';

export type VoiceAssistantState =
  | 'idle'
  | 'listening'
  | 'processing'
  | 'speaking'
  | 'completed'
  | 'error';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  accessibilityProfile: string;
  joinedDate: string;
}

export interface ActivityStep {
  stepNumber: number;
  label: string;
  detail: string;
  outcome: 'success' | 'warning' | 'error';
}

export interface ActivityRecord {
  id: string;
  command: string;
  summary: string;
  website: string;
  url: string;
  category: 'Navigation' | 'Form Assistance' | 'Reading' | 'Safe Action' | 'Multilingual';
  language: LanguageCode;
  status: ActivityStatus;
  date: string;
  time: string;
  durationSeconds: number;
  errorReason?: string;
  steps: ActivityStep[];
}

export interface VoiceMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  language: LanguageCode;
  timestamp: string;
  targetSite?: string;
  actionSummary?: string;
  requiresConfirmation?: boolean;
  confirmed?: boolean;
  isError?: boolean;
  suggestions?: string[];
}

export interface ExampleCommand {
  id: string;
  language: LanguageCode;
  category: string;
  command: string;
  translationNote?: string;
  simulatedResponse: string;
  targetSite: string;
  actionSummary: string;
  requiresConfirmation?: boolean;
}

export interface AccessibilitySettings {
  theme: ThemeMode;
  speechSpeed: number;
  voiceId: string;
  textSize: TextSizeOption;
  highContrast: boolean;
  reducedMotion: boolean;
  preferredLanguage: LanguageCode;
  wakeWordEnabled: boolean;
  wakePhrase: 'Hey VoiceBridge' | 'Bridge Listen' | 'Assist Mode';
  autoReadPageAlerts: boolean;
  confirmSensitiveActions: boolean;
  autoSpeakResponses: boolean;
}

export interface SitePermission {
  domain: string;
  label: string;
  enabled: boolean;
  lastActive: string;
}

export interface ExtensionState {
  isConnected: boolean;
  isConnecting: boolean;
  version: string;
  browserName: string;
  browserVersion: string;
  osName: string;
  activeTabTitle: string;
  activeTabUrl: string;
  lastHeartbeat: string;
  sitePermissions: SitePermission[];
}

export interface NotificationSettings {
  taskFailureAlerts: boolean;
  extensionDisconnectAlerts: boolean;
  weeklyUsageDigest: boolean;
  safetyConfirmationReminders: boolean;
  productUpdates: boolean;
}

export interface SecuritySession {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
}
