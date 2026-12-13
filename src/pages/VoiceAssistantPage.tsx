import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Globe2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RobotAvatar } from '../components/RobotAvatar';
import { MascotState } from '../components/mascot/mascotTypes';
import { VoiceBridgeMascot } from '../components/mascot/VoiceBridgeMascot';
import { useAppState } from '../context/AppStateContext';
import { EXAMPLE_COMMANDS, LANGUAGE_LABELS, VOICE_OPTIONS } from '../data/mockData';
import {
  aiAssistantService,
  ConversationTurn,
} from '../services/aiAssistantService';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakText,
  startNativeSpeechRecognition,
  stopBrowserSpeech,
  VoiceCaptureHandle,
} from '../services/speechService';
import { LanguageCode, VoiceAssistantState, VoiceMessage } from '../types/voicebridge';

const STATE_UI_MAP: Record<
  VoiceAssistantState,
  { title: string; badge: string; toneClass: string }
> = {
  idle: {
    title: 'Ready to chat or listen',
    badge: 'Idle',
    toneClass:
      'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  },
  listening: {
    title: 'Listening to your voice...',
    badge: 'Listening',
    toneClass:
      'bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-400/35',
  },
  processing: {
    title: 'Thinking through your message...',
    badge: 'Processing',
    toneClass:
      'bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-400/35',
  },
  speaking: {
    title: 'Sharing response',
    badge: 'Speaking',
    toneClass:
      'bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-400/35',
  },
  completed: {
    title: 'Completed smoothly',
    badge: 'Completed',
    toneClass:
      'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-400/35',
  },
  error: {
    title: 'Friendly recovery ready',
    badge: 'Error',
    toneClass:
      'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-400/35',
  },
};

export const VoiceAssistantPage: React.FC = () => {
  const {
    user,
    accessibility,
    extension,
    messages,
    pendingVoiceCommand,
    setPreferredLanguage,
    updateAccessibility,
    addMessage,
    confirmMessageAction,
    clearMessages,
    addActivity,
    setPendingVoiceCommand,
    botCustomization,
    openBotStudio,
  } = useAppState();

  const [assistantState, setAssistantState] = useState<VoiceAssistantState>('idle');
  const [isTypingResponse, setIsTypingResponse] = useState(false);
  const [isUserTyping, setIsUserTyping] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [voiceInputMode, setVoiceInputMode] = useState<'native' | 'simulated'>('simulated');
  const [activeLanguageFilter, setActiveLanguageFilter] = useState<LanguageCode>(
    accessibility.preferredLanguage
  );

  const timersRef = useRef<number[]>([]);
  const topicMemoryRef = useRef<Record<string, string>>({});
  const voiceCaptureRef = useRef<VoiceCaptureHandle | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const chatScrollContainerRef = useRef<HTMLDivElement | null>(null);

  const currentVoice =
    VOICE_OPTIONS.find((v) => v.id === accessibility.voiceId) ?? VOICE_OPTIONS[0];

  useEffect(() => {
    setActiveLanguageFilter(accessibility.preferredLanguage);
  }, [accessibility.preferredLanguage]);

  // Auto-scroll chat viewport smoothly to the latest message or typing bubble
  useEffect(() => {
    const container = chatScrollContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: accessibility.reducedMotion ? 'auto' : 'smooth',
    });
  }, [messages, isTypingResponse, accessibility.reducedMotion]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
      voiceCaptureRef.current?.stop();
      stopBrowserSpeech();
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  const handleInputChange = (value: string) => {
    setTextInput(value);
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    if (value.trim().length > 0) {
      setIsUserTyping(true);
      typingTimerRef.current = window.setTimeout(() => {
        setIsUserTyping(false);
      }, 2200);
    } else {
      setIsUserTyping(false);
    }
  };

  const runChatPipeline = async (rawCommand: string, lang: LanguageCode) => {
    const trimmed = rawCommand.trim();
    if (!trimmed) return;

    clearTimers();
    stopBrowserSpeech();
    setIsUserTyping(false);

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: VoiceMessage = {
      id: `msg_u_${Date.now()}`,
      sender: 'user',
      text: trimmed,
      language: lang,
      timestamp: nowLabel,
    };
    addMessage(userMsg);
    setLiveTranscript('');
    setAssistantState('processing');
    setIsTypingResponse(true);

    const historyTurns: ConversationTurn[] = [
      ...messages.slice(-8).map((m) => ({
        role: m.sender,
        text: m.text,
        language: m.language,
        topic: topicMemoryRef.current[m.id],
      })),
      { role: 'user', text: trimmed, language: lang },
    ];

    const thinkingDelay = accessibility.reducedMotion ? 80 : 680;

    const timer = window.setTimeout(async () => {
      try {
        const res = await aiAssistantService.sendMessage({
          message: trimmed,
          language: lang,
          history: historyTurns,
          context: {
            userName: user.name,
            extensionConnected: extension.isConnected,
            activeTabTitle: extension.activeTabTitle,
            activeTabUrl: extension.activeTabUrl,
            speechSpeed: accessibility.speechSpeed,
            voiceName: currentVoice.name,
            textSize: accessibility.textSize,
            highContrast: accessibility.highContrast,
            theme: accessibility.theme,
            wakePhrase: accessibility.wakePhrase,
          },
        });

        const replyId = `msg_a_${Date.now()}`;
        topicMemoryRef.current[replyId] = res.topic;

        const replyMsg: VoiceMessage = {
          id: replyId,
          sender: 'assistant',
          text: res.reply,
          language: res.language,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          targetSite: res.targetSite,
          actionSummary: res.actionSummary,
          requiresConfirmation: res.requiresConfirmation,
          confirmed: false,
          isError: res.isError,
          suggestions: res.suggestions,
        };

        setIsTypingResponse(false);
        addMessage(replyMsg);

        if (res.logAsActivity) {
          addActivity({
            id: `act_${Date.now()}`,
            command: trimmed,
            summary: res.actionSummary ?? res.reply.slice(0, 120),
            website: (res.targetSite ?? extension.activeTabUrl).split('/')[0].replace('https://', ''),
            url: res.targetSite ? `https://${res.targetSite}` : extension.activeTabUrl,
            category: res.requiresConfirmation
              ? 'Safe Action'
              : res.language !== 'en'
              ? 'Multilingual'
              : 'Navigation',
            language: res.language,
            status: res.isError ? 'failed' : 'completed',
            date: 'Dec 13, 2026',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            durationSeconds: 2.8,
            steps: [
              {
                stepNumber: 1,
                label: 'Received Assistant Message',
                detail: `Processed message in ${LANGUAGE_LABELS[res.language].name}.`,
                outcome: 'success',
              },
              {
                stepNumber: 2,
                label: res.isError ? 'Error Recovery Guidance' : 'Generated Context Response',
                detail: res.actionSummary ?? 'Answered from local conversational engine.',
                outcome: res.isError ? 'warning' : 'success',
              },
            ],
          });
        }

        if (res.isError) {
          setAssistantState('error');
          const recoverTimer = window.setTimeout(() => {
            setAssistantState('idle');
          }, 2200);
          timersRef.current.push(recoverTimer);
          return;
        }

        // Switch robot into speaking mode with optional TTS
        setAssistantState('speaking');
        let spokeNatively = false;
        if (accessibility.autoSpeakResponses && isSpeechSynthesisSupported()) {
          spokeNatively = speakText(res.reply, {
            language: res.language,
            rate: accessibility.speechSpeed,
            onEnd: () => {
              setAssistantState('completed');
              const backToIdle = window.setTimeout(() => setAssistantState('idle'), 900);
              timersRef.current.push(backToIdle);
            },
          });
        }

        if (!spokeNatively) {
          const speakDuration = accessibility.reducedMotion
            ? 450
            : Math.min(3400, Math.max(1500, Math.round(res.reply.length * 18)));
          const finishSpeakTimer = window.setTimeout(() => {
            setAssistantState(res.requiresConfirmation ? 'idle' : 'completed');
            if (!res.requiresConfirmation) {
              const backToIdle = window.setTimeout(() => setAssistantState('idle'), 1100);
              timersRef.current.push(backToIdle);
            }
          }, speakDuration);
          timersRef.current.push(finishSpeakTimer);
        }
      } catch {
        setIsTypingResponse(false);
        addMessage({
          id: `msg_err_${Date.now()}`,
          sender: 'assistant',
          text: 'Something went wrong while preparing that answer. Please try sending your message again.',
          language: lang,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true,
        });
        setAssistantState('error');
        const recoverTimer = window.setTimeout(() => setAssistantState('idle'), 2200);
        timersRef.current.push(recoverTimer);
      }
    }, thinkingDelay);

    timersRef.current.push(timer);
  };

  // Run pending command passed from Dashboard or History
  useEffect(() => {
    if (pendingVoiceCommand) {
      const cmd = pendingVoiceCommand;
      setPendingVoiceCommand(null);
      void runChatPipeline(cmd, accessibility.preferredLanguage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingVoiceCommand]);

  const startSimulatedVoiceCapture = () => {
    setVoiceInputMode('simulated');
    setAssistantState('listening');
    setLiveTranscript('');

    const langExamples = EXAMPLE_COMMANDS.filter(
      (c) => c.language === accessibility.preferredLanguage
    );
    const chosen =
      langExamples[Math.floor(Math.random() * langExamples.length)] ?? EXAMPLE_COMMANDS[0];
    const words = chosen.command.split(' ');

    words.forEach((_, index) => {
      const t = window.setTimeout(() => {
        setLiveTranscript(words.slice(0, index + 1).join(' '));
      }, 210 * (index + 1));
      timersRef.current.push(t);
    });

    const finishTimer = window.setTimeout(() => {
      void runChatPipeline(chosen.command, accessibility.preferredLanguage);
    }, 210 * words.length + 500);
    timersRef.current.push(finishTimer);
  };

  const handleToggleListening = () => {
    if (assistantState === 'listening') {
      clearTimers();
      voiceCaptureRef.current?.stop();
      voiceCaptureRef.current = null;
      if (liveTranscript.trim()) {
        void runChatPipeline(liveTranscript, accessibility.preferredLanguage);
      } else {
        setAssistantState('idle');
      }
      return;
    }

    if (assistantState === 'processing' || assistantState === 'speaking') {
      clearTimers();
      stopBrowserSpeech();
      setIsTypingResponse(false);
      setAssistantState('idle');
      setLiveTranscript('');
      return;
    }

    clearTimers();
    stopBrowserSpeech();

    // Try native Web Speech Recognition if supported; fall back smoothly to local simulation
    if (isSpeechRecognitionSupported()) {
      let latestTranscript = '';
      setVoiceInputMode('native');
      setAssistantState('listening');
      setLiveTranscript('');

      const handle = startNativeSpeechRecognition(accessibility.preferredLanguage, {
        onTranscript: (transcript, isFinal) => {
          latestTranscript = transcript;
          setLiveTranscript(transcript);
          if (isFinal && transcript) {
            voiceCaptureRef.current = null;
            void runChatPipeline(transcript, accessibility.preferredLanguage);
          }
        },
        onError: () => {
          voiceCaptureRef.current = null;
          // Graceful fallback to simulated voice phrase if microphone permission/hardware isn't active
          startSimulatedVoiceCapture();
        },
        onEnd: () => {
          voiceCaptureRef.current = null;
          if (!latestTranscript.trim()) {
            setAssistantState((curr) => (curr === 'listening' ? 'idle' : curr));
          }
        },
      });

      if (handle) {
        voiceCaptureRef.current = handle;
        return;
      }
    }

    startSimulatedVoiceCapture();
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || assistantState === 'processing') return;
    const cmd = textInput;
    setTextInput('');
    setIsUserTyping(false);
    void runChatPipeline(cmd, accessibility.preferredLanguage);
  };

  const handleLanguageSelect = (lang: LanguageCode) => {
    setPreferredLanguage(lang);
    setActiveLanguageFilter(lang);
  };

  const handleClearConversation = () => {
    clearTimers();
    stopBrowserSpeech();
    voiceCaptureRef.current?.stop();
    setIsTypingResponse(false);
    setAssistantState('idle');
    clearMessages();
  };

  const handleSpeakMessage = (msg: VoiceMessage) => {
    clearTimers();
    setAssistantState('speaking');
    const started = speakText(msg.text, {
      language: msg.language,
      rate: accessibility.speechSpeed,
      onEnd: () => setAssistantState('idle'),
    });
    if (!started) {
      const t = window.setTimeout(() => setAssistantState('idle'), 1600);
      timersRef.current.push(t);
    }
  };

  // Map assistant + typing state cleanly to 3D robot animation state
  const currentMascotState: MascotState =
    assistantState === 'processing'
      ? 'thinking'
      : assistantState === 'completed'
      ? 'success'
      : assistantState === 'idle' && isUserTyping
      ? 'attentive'
      : assistantState;

  const filteredExamples = EXAMPLE_COMMANDS.filter((c) => c.language === activeLanguageFilter);

  const latestAssistantMsgId = [...messages]
    .reverse()
    .find((m) => m.sender === 'assistant')?.id;

  const stateDisplay =
    assistantState === 'idle' && isUserTyping
      ? {
          title: 'Listening to what you are typing...',
          badge: 'Attentive',
          toneClass:
            'bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-400/35',
        }
      : STATE_UI_MAP[assistantState];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left/Main Column: Open Floating 3D Robot Above Conversation Interface */}
      <div className="xl:col-span-8 space-y-6">
        {/* Standalone Floating 3D Robot + Unboxed Companion Controls (Zero Card/Box) */}
        <div className="flex flex-col sm:flex-row items-center gap-6 px-1">
          <div className="shrink-0">
            <VoiceBridgeMascot
              size="medium"
              state={currentMascotState}
              customization={botCustomization}
              waveOnMount={true}
              onClick={handleToggleListening}
            />
          </div>

          <div className="flex-1 text-center sm:text-left space-y-3.5 min-w-0">
            <div aria-live="polite" className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <span
                  className={`px-2.5 py-0.5 rounded-lg border text-xs font-medium whitespace-nowrap ${stateDisplay.toneClass}`}
                >
                  {stateDisplay.badge}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 min-w-0">
                  <Globe2 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
                  <span className="font-medium truncate max-w-[200px] sm:max-w-xs">
                    {extension.isConnected ? extension.activeTabTitle : 'Local Assistant Mode'}
                  </span>
                </div>
              </div>

              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
                {stateDisplay.title}
              </h2>

              <p className="text-sm text-slate-600 dark:text-slate-300 vb-muted min-h-[1.4rem]">
                {assistantState === 'listening'
                  ? liveTranscript ||
                    `Listening (${voiceInputMode === 'native' ? 'browser microphone' : 'local simulation'})...`
                  : assistantState === 'processing'
                  ? 'Understanding your message and checking context...'
                  : assistantState === 'speaking'
                  ? `Responding via ${currentVoice.name} (${accessibility.speechSpeed.toFixed(2)}x)`
                  : 'Type a question below or tap the robot to talk with VoiceBridge.'}
              </p>
            </div>

            {/* Equalizer Waveform */}
            <div
              aria-hidden="true"
              className="flex items-center justify-center sm:justify-start gap-1.5 h-6"
            >
              {[0.4, 0.72, 1, 0.58, 0.9, 0.5, 0.84, 0.45, 0.72].map((heightRatio, idx) => {
                const isAnimated =
                  (assistantState === 'listening' || assistantState === 'speaking') &&
                  !accessibility.reducedMotion;
                return (
                  <span
                    key={idx}
                    className={`w-1.5 rounded-full transition-colors ${
                      currentMascotState === 'listening' || currentMascotState === 'attentive'
                        ? 'bg-cyan-500 dark:bg-cyan-400'
                        : currentMascotState === 'speaking'
                        ? 'bg-violet-500 dark:bg-violet-400'
                        : currentMascotState === 'thinking'
                        ? 'bg-violet-400'
                        : currentMascotState === 'success'
                        ? 'bg-emerald-500 dark:bg-emerald-400'
                        : currentMascotState === 'error'
                        ? 'bg-amber-500 dark:bg-amber-400'
                        : 'bg-slate-300 dark:bg-slate-700'
                    } ${isAnimated ? 'vb-wave-bar' : ''}`}
                    style={{
                      height: `${Math.round(heightRatio * 22)}px`,
                      animationDelay: `${idx * 90}ms`,
                    }}
                  />
                );
              })}
            </div>

            {/* Mic + Clear Chat Controls */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleToggleListening}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  assistantState === 'idle' ||
                  assistantState === 'completed' ||
                  assistantState === 'error'
                    ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-sm'
                    : 'bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white'
                }`}
              >
                {assistantState === 'listening' ? (
                  <>
                    <MicOff className="w-4 h-4" aria-hidden="true" />
                    <span>Finish &amp; Send</span>
                  </>
                ) : assistantState === 'processing' || assistantState === 'speaking' ? (
                  <>
                    <Square className="w-4 h-4" aria-hidden="true" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" aria-hidden="true" />
                    <span>Start Voice Input</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleClearConversation}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#12192E] hover:bg-slate-50 dark:hover:bg-[#18213B] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear Chat</span>
              </button>

              <button
                type="button"
                onClick={openBotStudio}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-violet-300/70 dark:border-violet-500/45 bg-violet-50/80 dark:bg-[#141C38] hover:bg-violet-100 dark:hover:bg-[#1A2548] text-xs sm:text-sm font-semibold text-violet-900 dark:text-cyan-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-cyan-400" aria-hidden="true" />
                <span>Customize My Bot ✨</span>
              </button>
            </div>
          </div>
        </div>

        {/* Conversation Interface Card */}
        <section
          aria-label="VoiceBridge AI Chat Conversation"
          className="rounded-3xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] overflow-hidden vb-card-shadow vb-surface"
        >
          {/* Top Bar */}
          <div className="px-5 sm:px-6 py-3.5 border-b border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 bg-slate-50/80 dark:bg-[#0B1120]">
            <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
              Conversation
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {/* Auto-Read Aloud Toggle */}
              {isSpeechSynthesisSupported() && (
                <button
                  type="button"
                  onClick={() =>
                    updateAccessibility({ autoSpeakResponses: !accessibility.autoSpeakResponses })
                  }
                  aria-pressed={accessibility.autoSpeakResponses}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    accessibility.autoSpeakResponses
                      ? 'bg-cyan-50 dark:bg-cyan-500/15 border-cyan-300 dark:border-cyan-400/40 text-cyan-800 dark:text-cyan-200'
                      : 'bg-white dark:bg-[#12192E] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {accessibility.autoSpeakResponses ? (
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{accessibility.autoSpeakResponses ? 'Speech On' : 'Speech Off'}</span>
                </button>
              )}

              {/* Language Switcher */}
              <div
                role="group"
                aria-label="Assistant Language"
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#080C18] border border-slate-200 dark:border-slate-800"
              >
                {(['en', 'te', 'hi'] as LanguageCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleLanguageSelect(code)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      accessibility.preferredLanguage === code
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {LANGUAGE_LABELS[code].nativeName}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Chat Conversation Viewport */}
          <div
            ref={chatScrollContainerRef}
            aria-label="Conversation messages"
            className="p-5 sm:p-6 space-y-5 max-h-[460px] min-h-[300px] overflow-y-auto bg-slate-50/40 dark:bg-[#0B1020]/60"
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && <RobotAvatar size="sm" isError={msg.isError} />}

                  <div
                    className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 border transition-colors ${
                      isUser
                        ? 'bg-violet-600 text-white border-violet-500 rounded-br-md shadow-sm'
                        : msg.isError
                        ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/35 text-slate-900 dark:text-amber-100 rounded-bl-md'
                        : 'bg-white dark:bg-[#151E34] border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-md vb-card-shadow vb-surface'
                    }`}
                  >
                    {/* Header Metadata */}
                    <div
                      className={`flex items-center justify-between gap-3 text-xs mb-1.5 ${
                        isUser ? 'text-violet-100' : 'text-slate-500 dark:text-slate-400 vb-muted'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold">
                          {isUser ? 'You' : 'VoiceBridge Bot'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{LANGUAGE_LABELS[msg.language].short}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{msg.timestamp}</span>
                      </div>

                      {!isUser && isSpeechSynthesisSupported() && (
                        <button
                          type="button"
                          onClick={() => handleSpeakMessage(msg)}
                          aria-label="Read this message aloud"
                          title="Read aloud"
                          className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {msg.isError && (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 mb-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Recovery Notice</span>
                      </div>
                    )}

                    <p className="text-sm leading-relaxed whitespace-pre-line">{msg.text}</p>

                    {msg.actionSummary && (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-200/80 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2 text-xs text-cyan-700 dark:text-cyan-300">
                        <span className="font-medium">{msg.actionSummary}</span>
                        {msg.targetSite && (
                          <span className="font-mono text-slate-500 dark:text-slate-400">
                            {msg.targetSite}
                          </span>
                        )}
                      </div>
                    )}

                    {msg.requiresConfirmation && !msg.confirmed && (
                      <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-700/70 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            confirmMessageAction(msg.id);
                            setAssistantState('completed');
                            const t = window.setTimeout(() => setAssistantState('idle'), 1800);
                            timersRef.current.push(t);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Confirm Action</span>
                        </button>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Safe Action Guardrail active
                        </span>
                      </div>
                    )}

                    {msg.confirmed && (
                      <div className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-300 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Action confirmed</span>
                      </div>
                    )}

                    {/* Follow-up suggestions on latest assistant reply */}
                    {!isUser &&
                      msg.id === latestAssistantMsgId &&
                      msg.suggestions &&
                      msg.suggestions.length > 0 &&
                      !isTypingResponse && (
                        <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-700/60 flex flex-wrap gap-1.5">
                          {msg.suggestions.map((suggestion) => (
                            <button
                              key={suggestion}
                              type="button"
                              onClick={() =>
                                void runChatPipeline(suggestion, accessibility.preferredLanguage)
                              }
                              className="px-2.5 py-1 rounded-lg bg-violet-50 dark:bg-violet-500/15 hover:bg-violet-100 dark:hover:bg-violet-500/25 border border-violet-200/80 dark:border-violet-400/30 text-xs font-medium text-violet-800 dark:text-violet-200 transition-colors cursor-pointer text-left"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                </div>
              );
            })}

            {/* Typing / Thinking Indicator */}
            {isTypingResponse && (
              <div className="flex items-end gap-3 justify-start" aria-live="polite">
                <RobotAvatar size="sm" />
                <div className="rounded-2xl rounded-bl-md px-4 py-3 bg-white dark:bg-[#151E34] border border-slate-200 dark:border-slate-800 vb-card-shadow flex items-center gap-2.5">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Thinking
                  </span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-500 dark:bg-cyan-400 vb-typing-dot" />
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-violet-500 dark:bg-cyan-400 vb-typing-dot"
                      style={{ animationDelay: '160ms' }}
                    />
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-violet-500 dark:bg-cyan-400 vb-typing-dot"
                      style={{ animationDelay: '320ms' }}
                    />
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={handleTextSubmit}
            className="p-4 border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0D1324] flex items-center gap-3"
          >
            <label htmlFor="voice-text-command" className="sr-only">
              Ask VoiceBridge a question or enter a command
            </label>
            <input
              id="voice-text-command"
              type="text"
              value={textInput}
              onChange={(e) => handleInputChange(e.target.value)}
              onBlur={() => setIsUserTyping(false)}
              placeholder={`Ask about VoiceBridge or enter a command in ${
                LANGUAGE_LABELS[accessibility.preferredLanguage].name
              }...`}
              className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm"
            />
            <button
              type="submit"
              disabled={!textInput.trim() || assistantState === 'processing'}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>
      </div>

      {/* Right Column: Conversational Prompts, Voice Commands & Local Engine Notice */}
      <aside className="xl:col-span-4 space-y-6">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 space-y-5 vb-card-shadow vb-surface">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-1">
              Ask or Try Commands
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
              Click any question or simulated browser command to chat with the assistant.
            </p>
          </div>

          {/* Quick Assistant Q&A Prompts */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Helpful Questions
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                'What is VoiceBridge?',
                'How does smart form filling work?',
                'How do Safe Actions protect me?',
                'Test error recovery',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={assistantState === 'processing'}
                  onClick={() => void runChatPipeline(prompt, accessibility.preferredLanguage)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#161F38] hover:bg-violet-50 dark:hover:bg-violet-600/20 border border-slate-200 dark:border-slate-700/80 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer disabled:opacity-60 text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Sample Browser Commands
              </p>
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080C18] border border-slate-200 dark:border-slate-800">
              {(['en', 'te', 'hi'] as LanguageCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleLanguageSelect(code)}
                  className={`py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeLanguageFilter === code
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {LANGUAGE_LABELS[code].name}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {filteredExamples.map((example) => (
                <button
                  key={example.id}
                  type="button"
                  disabled={assistantState === 'processing'}
                  onClick={() => void runChatPipeline(example.command, example.language)}
                  className="w-full text-left p-3.5 rounded-2xl bg-slate-50 dark:bg-[#141C32] hover:bg-violet-50/70 dark:hover:bg-[#1A2440] border border-slate-200/90 dark:border-slate-800 hover:border-violet-300 dark:hover:border-violet-500/40 transition-colors space-y-1.5 cursor-pointer disabled:opacity-60"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-cyan-700 dark:text-cyan-400">
                    <span className="font-medium">{example.category}</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400 truncate">
                      {example.targetSite}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                    “{example.command}”
                  </p>
                  {example.translationNote && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
                      {example.translationNote}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Honest Service Layer Status Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-5 space-y-2 vb-card-shadow vb-surface">
          <p className="text-xs font-semibold text-slate-900 dark:text-white">
            Local Conversational Preview
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed vb-muted">
            Chat replies run on VoiceBridge’s local frontend conversational engine with context
            memory. Speech synthesis uses your browser when enabled, and the service layer is ready
            for FastAPI backend integration.
          </p>
        </div>
      </aside>
    </div>
  );
};
