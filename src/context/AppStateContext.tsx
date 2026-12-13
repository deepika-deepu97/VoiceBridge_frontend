import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AccessibilitySettings,
  ActivityRecord,
  ExtensionState,
  LanguageCode,
  NotificationSettings,
  SecuritySession,
  UserProfile,
  VoiceMessage,
} from '../types/voicebridge';
import { BotCustomization } from '../types/botCustomization';
import {
  DEFAULT_BOT_CUSTOMIZATION,
  localBotCustomizationRepository,
  sanitizeBotCustomization,
} from '../data/botCustomizationOptions';
import {
  DEFAULT_ACCESSIBILITY_SETTINGS,
  DEFAULT_EXTENSION_STATE,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_USER,
  INITIAL_ACTIVITIES,
  INITIAL_MESSAGES,
  INITIAL_SESSIONS,
} from '../data/mockData';

interface ToastState {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface AppStateContextValue {
  isAuthenticated: boolean;
  user: UserProfile;
  accessibility: AccessibilitySettings;
  extension: ExtensionState;
  activities: ActivityRecord[];
  messages: VoiceMessage[];
  notifications: NotificationSettings;
  sessions: SecuritySession[];
  defaultLandingRoute: string;
  historyRetentionDays: number;
  twoFactorEnabled: boolean;
  toast: ToastState | null;
  pendingVoiceCommand: string | null;
  botCustomization: BotCustomization;
  isBotStudioOpen: boolean;
  openBotStudio: () => void;
  closeBotStudio: () => void;
  applyBotCustomization: (customization: BotCustomization) => void;
  saveBotCustomization: (customization: BotCustomization) => void;
  resetBotCustomization: () => BotCustomization;
  login: (email: string, name?: string) => void;
  signup: (name: string, email: string, accessibilityProfile: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<UserProfile>) => void;
  updateAccessibility: (updates: Partial<AccessibilitySettings>) => void;
  resetAccessibility: () => void;
  setPreferredLanguage: (lang: LanguageCode) => void;
  toggleTheme: () => void;
  toggleExtensionConnection: () => void;
  toggleSitePermission: (domain: string) => void;
  addActivity: (activity: ActivityRecord) => void;
  addMessage: (message: VoiceMessage) => void;
  confirmMessageAction: (messageId: string) => void;
  clearMessages: () => void;
  updateNotifications: (updates: Partial<NotificationSettings>) => void;
  setDefaultLandingRoute: (route: string) => void;
  setHistoryRetentionDays: (days: number) => void;
  toggleTwoFactor: () => void;
  revokeSession: (sessionId: string) => void;
  showToast: (message: string, type?: ToastState['type']) => void;
  dismissToast: () => void;
  setPendingVoiceCommand: (command: string | null) => void;
}

const AppStateContext = createContext<AppStateContextValue | undefined>(undefined);

const STORAGE_KEY = 'voicebridge_state_v1';

interface PersistedState {
  isAuthenticated: boolean;
  user: UserProfile;
  accessibility: AccessibilitySettings;
  extensionConnected: boolean;
  notifications: NotificationSettings;
  defaultLandingRoute: string;
  historyRetentionDays: number;
  twoFactorEnabled: boolean;
}

function loadPersistedState(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = loadPersistedState();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(initial.isAuthenticated ?? false);
  const [user, setUser] = useState<UserProfile>(initial.user ?? DEFAULT_USER);
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>({
    ...DEFAULT_ACCESSIBILITY_SETTINGS,
    ...(initial.accessibility ?? {}),
  });
  const [extension, setExtension] = useState<ExtensionState>({
    ...DEFAULT_EXTENSION_STATE,
    isConnected: initial.extensionConnected ?? DEFAULT_EXTENSION_STATE.isConnected,
  });
  const [activities, setActivities] = useState<ActivityRecord[]>(INITIAL_ACTIVITIES);
  const [messages, setMessages] = useState<VoiceMessage[]>(INITIAL_MESSAGES);
  const [notifications, setNotifications] = useState<NotificationSettings>({
    ...DEFAULT_NOTIFICATIONS,
    ...(initial.notifications ?? {}),
  });
  const [sessions, setSessions] = useState<SecuritySession[]>(INITIAL_SESSIONS);
  const [defaultLandingRoute, setDefaultLandingRoute] = useState<string>(
    initial.defaultLandingRoute ?? '/dashboard'
  );
  const [historyRetentionDays, setHistoryRetentionDays] = useState<number>(
    initial.historyRetentionDays ?? 90
  );
  const [twoFactorEnabled, setTwoFactorEnabled] = useState<boolean>(
    initial.twoFactorEnabled ?? true
  );
  const [toast, setToast] = useState<ToastState | null>(null);
  const [pendingVoiceCommand, setPendingVoiceCommand] = useState<string | null>(null);
  const [botCustomization, setBotCustomization] = useState<BotCustomization>(() =>
    localBotCustomizationRepository.load(initial.user?.id)
  );
  const [isBotStudioOpen, setIsBotStudioOpen] = useState(false);

  // Sync theme & accessibility classes directly onto documentElement
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', accessibility.highContrast ? true : accessibility.theme === 'dark');

    root.classList.remove('text-scale-standard', 'text-scale-large', 'text-scale-xl');
    if (accessibility.textSize === 'large') {
      root.classList.add('text-scale-large');
    } else if (accessibility.textSize === 'extra-large') {
      root.classList.add('text-scale-xl');
    } else {
      root.classList.add('text-scale-standard');
    }

    root.classList.toggle('high-contrast', accessibility.highContrast);
    root.classList.toggle('reduced-motion', accessibility.reducedMotion);
  }, [
    accessibility.theme,
    accessibility.textSize,
    accessibility.highContrast,
    accessibility.reducedMotion,
  ]);

  // Persist user settings to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        isAuthenticated,
        user,
        accessibility,
        extensionConnected: extension.isConnected,
        notifications,
        defaultLandingRoute,
        historyRetentionDays,
        twoFactorEnabled,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [
    isAuthenticated,
    user,
    accessibility,
    extension.isConnected,
    notifications,
    defaultLandingRoute,
    historyRetentionDays,
    twoFactorEnabled,
  ]);

  const showToast = (message: string, type: ToastState['type'] = 'success') => {
    const id = `${Date.now()}`;
    setToast({ id, message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const dismissToast = () => setToast(null);

  const login = (email: string, name?: string) => {
    setIsAuthenticated(true);
    setUser((prev) => ({
      ...prev,
      email,
      name: name?.trim() ? name : prev.email === email ? prev.name : email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    }));
    showToast('Signed in to VoiceBridge Control Center.', 'success');
  };

  const signup = (name: string, email: string, accessibilityProfile: string) => {
    setIsAuthenticated(true);
    setUser({
      ...DEFAULT_USER,
      id: `usr_${Date.now()}`,
      name,
      email,
      accessibilityProfile,
      joinedDate: 'December 2026',
    });
    showToast(`Welcome to VoiceBridge, ${name}. Your control center is ready.`, 'success');
  };

  const logout = () => {
    setIsAuthenticated(false);
    showToast('You have been signed out safely.', 'info');
  };

  const updateUser = (updates: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updates }));
  };

  const updateAccessibility = (updates: Partial<AccessibilitySettings>) => {
    setAccessibility((prev) => ({ ...prev, ...updates }));
  };

  const resetAccessibility = () => {
    setAccessibility(DEFAULT_ACCESSIBILITY_SETTINGS);
    showToast('Accessibility preferences restored to defaults.', 'info');
  };

  const setPreferredLanguage = (preferredLanguage: LanguageCode) => {
    setAccessibility((prev) => ({ ...prev, preferredLanguage }));
  };

  const toggleTheme = () => {
    setAccessibility((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const toggleExtensionConnection = () => {
    if (extension.isConnecting) return;
    const nextConnected = !extension.isConnected;
    setExtension((prev) => ({ ...prev, isConnecting: true }));
    window.setTimeout(() => {
      setExtension((prev) => ({
        ...prev,
        isConnected: nextConnected,
        isConnecting: false,
        lastHeartbeat: nextConnected ? 'Just now' : 'Disconnected',
      }));
      showToast(
        nextConnected
          ? 'Chrome extension paired and listening for webpage context.'
          : 'Chrome extension disconnected. Local simulation remains available.',
        nextConnected ? 'success' : 'info'
      );
    }, 700);
  };

  const toggleSitePermission = (domain: string) => {
    setExtension((prev) => ({
      ...prev,
      sitePermissions: prev.sitePermissions.map((site) =>
        site.domain === domain ? { ...site, enabled: !site.enabled } : site
      ),
    }));
    showToast(`Updated VoiceBridge permissions for ${domain}.`, 'info');
  };

  const addActivity = (activity: ActivityRecord) => {
    setActivities((prev) => [activity, ...prev]);
  };

  const addMessage = (message: VoiceMessage) => {
    setMessages((prev) => [...prev, message]);
  };

  const confirmMessageAction = (messageId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, confirmed: true } : m))
    );
    const followUp: VoiceMessage = {
      id: `msg_${Date.now()}`,
      sender: 'assistant',
      text: 'Confirmation received. Action completed safely with zero form errors.',
      language: accessibility.preferredLanguage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actionSummary: 'Confirmed & executed action',
    };
    setMessages((prev) => [...prev, followUp]);
    showToast('Action confirmed and completed.', 'success');
  };

  const clearMessages = () => {
    setMessages([
      {
        id: `msg_reset_${Date.now()}`,
        sender: 'assistant',
        text: 'Fresh conversation started! Ask me anything about VoiceBridge accessibility, voice navigation, forms, or supported languages.',
        language: accessibility.preferredLanguage,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: [
          'What can VoiceBridge do?',
          'How do I change speech speed?',
          'Which languages are supported?',
        ],
      },
    ]);
    showToast('Started a fresh conversation.', 'info');
  };

  const updateNotifications = (updates: Partial<NotificationSettings>) => {
    setNotifications((prev) => ({ ...prev, ...updates }));
  };

  const toggleTwoFactor = () => {
    setTwoFactorEnabled((prev) => {
      const next = !prev;
      showToast(
        next ? 'Two-factor verification enabled.' : 'Two-factor verification disabled.',
        'info'
      );
      return next;
    });
  };

  const revokeSession = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    showToast('Browser session revoked.', 'info');
  };

  const openBotStudio = () => setIsBotStudioOpen(true);
  const closeBotStudio = () => setIsBotStudioOpen(false);

  const applyBotCustomization = (nextCustomization: BotCustomization) => {
    const clean = sanitizeBotCustomization(nextCustomization);
    setBotCustomization(clean);
    showToast('New companion look applied.', 'info');
  };

  const saveBotCustomization = (nextCustomization: BotCustomization) => {
    const saved = localBotCustomizationRepository.save(nextCustomization, user.id);
    setBotCustomization(saved);
    setIsBotStudioOpen(false);
    showToast('Custom VoiceBridge companion saved!', 'success');
  };

  const resetBotCustomization = () => {
    const restored = localBotCustomizationRepository.reset(user.id);
    setBotCustomization({ ...DEFAULT_BOT_CUSTOMIZATION });
    showToast('Restored the original VoiceBridge companion look.', 'info');
    return restored;
  };

  return (
    <AppStateContext.Provider
      value={{
        isAuthenticated,
        user,
        accessibility,
        extension,
        activities,
        messages,
        notifications,
        sessions,
        defaultLandingRoute,
        historyRetentionDays,
        twoFactorEnabled,
        toast,
        pendingVoiceCommand,
        botCustomization,
        isBotStudioOpen,
        openBotStudio,
        closeBotStudio,
        applyBotCustomization,
        saveBotCustomization,
        resetBotCustomization,
        login,
        signup,
        logout,
        updateUser,
        updateAccessibility,
        resetAccessibility,
        setPreferredLanguage,
        toggleTheme,
        toggleExtensionConnection,
        toggleSitePermission,
        addActivity,
        addMessage,
        confirmMessageAction,
        clearMessages,
        updateNotifications,
        setDefaultLandingRoute,
        setHistoryRetentionDays,
        toggleTwoFactor,
        revokeSession,
        showToast,
        dismissToast,
        setPendingVoiceCommand,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
