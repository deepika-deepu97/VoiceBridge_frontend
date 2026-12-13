import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Chrome,
  Eye,
  FileText,
  Globe2,
  Hand,
  Layers,
  Menu,
  MessageSquare,
  Mic,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { MascotState } from '../components/mascot/mascotTypes';
import { VoiceBridgeMascot } from '../components/mascot/VoiceBridgeMascot';
import { useAppState } from '../context/AppStateContext';
import { LanguageCode } from '../types/voicebridge';

const PREVIEW_SCENARIOS: Record<
  LanguageCode,
  {
    label: string;
    command: string;
    site: string;
    steps: string[];
    reply: string;
  }
> = {
  en: {
    label: 'English',
    command: '"Book the Tuesday 10:00 AM follow-up and pause before submitting."',
    site: 'portal.healthconnect.org/appointments',
    steps: [
      'Identified 5 form fields on active Chrome tab',
      'Selected Tuesday Dec 15 · 10:00 AM slot',
      'Paused at Submit Appointment for verbal confirmation',
    ],
    reply: 'Ready to submit Tuesday 10:00 AM with Dr. Lin. Say "Confirm" to complete.',
  },
  te: {
    label: 'తెలుగు (Telugu)',
    command: '"నా డిసెంబర్ విద్యుత్ బిల్లు వివరాలను చదివి వినిపించు"',
    site: 'cityutility.gov/billing/summary',
    steps: [
      'Parsed natural Telugu voice intent',
      'Located billing table: ₹1,480 due Dec 20',
      'Spoke clear summary via Kiran voice at 1.0x',
    ],
    reply: 'మీ డిసెంబర్ నెల బిల్లు ₹1,480. చివరి తేదీ డిసెంబర్ 20.',
  },
  hi: {
    label: 'हिन्दी (Hindi)',
    command: '"इस फॉर्म में मेरा पता भरें और भेजने से पहले पूछें"',
    site: 'citizenservices.gov/application',
    steps: [
      'Recognized Hindi form-assistance command',
      'Filled Street, City, and 6-digit PIN safely',
      'Highlighted final button and awaited user approval',
    ],
    reply: 'पता विवरण भर दिए गए हैं। सबमिट करने के लिए "हाँ, भेजें" बोलें।',
  },
};

const FEATURES = [
  {
    number: '01',
    title: 'Voice Navigation',
    description:
      'Move across links, tabs, headings, and scrollable sections with everyday spoken requests—no memorizing rigid keyboard shortcuts or grid coordinates.',
    detail: 'Works across dynamic menus, tables, and multi-step portals.',
    icon: Mic,
    span: 'lg:col-span-2',
  },
  {
    number: '02',
    title: 'AI Web Understanding',
    description:
      'Reads visual page structure and landmarks so cluttered sidebars and popups stay out of your way.',
    detail: 'Extracts the core article, form, or action.',
    icon: Layers,
    span: 'lg:col-span-1',
  },
  {
    number: '03',
    title: 'Smart Form Assistance',
    description:
      'Maps complex multi-field forms, fills saved contact details accurately, and reads back every entry before submission.',
    detail: 'Eliminates repetitive typing fatigue.',
    icon: FileText,
    span: 'lg:col-span-1',
  },
  {
    number: '04',
    title: 'Multilingual Support',
    description:
      'Speak naturally and hear spoken feedback in English, Telugu, or Hindi—switching languages mid-session whenever you prefer.',
    detail: 'Natural regional phrasing supported.',
    icon: Globe2,
    span: 'lg:col-span-2',
  },
  {
    number: '05',
    title: 'Safe Actions',
    description:
      'High-stakes steps like payments, deletions, and final form submissions automatically pause for clear verbal confirmation.',
    detail: 'Zero accidental clicks or unintended checkouts.',
    icon: ShieldCheck,
    span: 'lg:col-span-1',
  },
  {
    number: '06',
    title: 'Error Recovery',
    description:
      'When a form rejects an input or a page session expires, VoiceBridge explains the cause in plain speech and guides the fix.',
    detail: 'Turns silent web errors into clear next steps.',
    icon: RotateCcw,
    span: 'lg:col-span-2',
  },
];

export const LandingPage: React.FC = () => {
  const { isAuthenticated, accessibility, botCustomization, openBotStudio, toast, dismissToast } =
    useAppState();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewLang, setPreviewLang] = useState<LanguageCode>('en');
  const [heroMascotState, setHeroMascotState] = useState<MascotState>('idle');
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (accessibility.reducedMotion) {
      setScrollProgress(0);
      return;
    }
    const handleScroll = () => {
      const progress = Math.min(Math.max(window.scrollY / 560, 0), 1);
      setScrollProgress(progress);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [accessibility.reducedMotion]);

  const activeScenario = PREVIEW_SCENARIOS[previewLang];

  const handlePrimaryCta = () => {
    navigate(isAuthenticated ? '/dashboard' : '/register');
  };

  const handleHeroMascotClick = () => {
    setHeroMascotState((prev) => {
      if (prev === 'idle') return 'listening';
      if (prev === 'listening') return 'speaking';
      if (prev === 'speaking') return 'success';
      return 'idle';
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] dark:bg-[#080C18] text-slate-900 dark:text-slate-100">
      {/* Top Navigation Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#080C18]/90 backdrop-blur-md vb-surface">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <Link to="/" className="whitespace-nowrap shrink-0 rounded-md">
            <Logo />
          </Link>

          {/* Zone 2: 4 Concise Single-Line Nav Links */}
          <nav
            aria-label="Landing Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#features"
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#use-cases"
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Use Cases
            </a>
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Dashboard' : 'Sign In'}
            </Link>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1020] px-4 py-4 space-y-2 vb-surface">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              How It Works
            </a>
            <a
              href="#use-cases"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Use Cases
            </a>
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {isAuthenticated ? 'Dashboard' : 'Sign In'}
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handlePrimaryCta();
              }}
              className="w-full mt-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold text-center cursor-pointer"
            >
              Get Started
            </button>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/70">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(34,211,238,0.12),transparent_50%)]"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-sm font-semibold text-cyan-700 dark:text-cyan-400 mb-4 tracking-wide">
                  Voice accessibility &amp; hands-free web control
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-slate-950 dark:text-white leading-[1.08] mb-6"
                  style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)', textWrap: 'balance' }}
                >
                  Your Voice. Your Web. Your Freedom.
                </h1>
                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-8 vb-muted">
                  VoiceBridge turns natural speech into safe, reliable web actions. Navigate
                  portals, fill complex forms, and read dense pages hands-free in English,
                  Telugu, and Hindi—built for visual accessibility, mobility support, and
                  everyday digital independence.
                </p>

                <div className="flex flex-wrap items-center gap-4 mb-8">
                  <button
                    type="button"
                    onClick={handlePrimaryCta}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <Link
                    to="/voice-assistant"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-[#0F1629] hover:bg-slate-50 dark:hover:bg-[#161F38] border border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-100 font-medium text-base transition-colors whitespace-nowrap shrink-0 vb-card-shadow"
                  >
                    <MessageSquare className="w-4 h-4 text-violet-600 dark:text-cyan-400" aria-hidden="true" />
                    <span>Chat With Assistant</span>
                  </Link>
                </div>

                {/* Unboxed quiet metadata proof line */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-6 vb-muted">
                  <span>WCAG AA High-Contrast Ready</span>
                  <span aria-hidden="true">·</span>
                  <span>English, Telugu &amp; Hindi</span>
                  <span aria-hidden="true">·</span>
                  <span>Verbal Confirmation Guardrails</span>
                </div>

                {/* Unboxed Theme & Companion Expression Preview Strip */}
                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200/70 dark:border-slate-800/70">
                  <ThemeToggle showLabel={true} />
                  <div
                    role="group"
                    aria-label="Preview companion states"
                    className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-[#0F1629] border border-slate-200 dark:border-slate-800"
                  >
                    {(
                      [
                        { id: 'idle', label: 'Idle' },
                        { id: 'listening', label: 'Listen' },
                        { id: 'thinking', label: 'Think' },
                        { id: 'speaking', label: 'Speak' },
                        { id: 'success', label: 'Wave' },
                      ] as { id: MascotState; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setHeroMascotState(opt.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          heroMascotState === opt.id
                            ? 'bg-violet-600 text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Hero: Standalone Floating 3D Robot (Zero Box, Card, or Background) */}
              <div className="lg:col-span-6 flex flex-col items-center justify-center gap-3">
                <VoiceBridgeMascot
                  size="hero"
                  state={heroMascotState}
                  customization={botCustomization}
                  waveOnMount={true}
                  scrollProgress={scrollProgress}
                  onClick={handleHeroMascotClick}
                  className="mx-auto"
                />
                <button
                  type="button"
                  onClick={openBotStudio}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/95 dark:bg-[#111933] hover:bg-violet-50 dark:hover:bg-[#182246] border border-violet-300/70 dark:border-violet-500/45 text-slate-900 dark:text-white text-sm font-semibold transition-all cursor-pointer shadow-md whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-violet-600 dark:text-cyan-400" aria-hidden="true" />
                  <span>Customize My Bot ✨</span>
                </button>
              </div>
            </div>
          </div>
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] bg-white dark:bg-[#131A2E] border border-slate-200 dark:border-slate-700/90 rounded-xl shadow-2xl px-4 py-3 flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-sm text-slate-800 dark:text-slate-100 flex-1 leading-snug">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-0.5 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>

        {/* Interactive Product Dashboard Preview */}
        <section className="py-16 lg:py-20 border-b border-slate-200/80 dark:border-slate-800/70 bg-white/70 dark:bg-[#0B1020]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-sm font-semibold text-cyan-700 dark:text-cyan-400 mb-2">
                  Interactive Control Preview
                </p>
                <h2
                  className="font-display font-bold text-slate-950 dark:text-white tracking-tight"
                  style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
                >
                  One control center connected to every browser tab
                </h2>
              </div>

              {/* Language Switcher for Preview */}
              <div
                role="tablist"
                aria-label="Preview command language"
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0F1629] border border-slate-200 dark:border-slate-800 self-start"
              >
                {(['en', 'te', 'hi'] as LanguageCode[]).map((lang) => (
                  <button
                    key={lang}
                    role="tab"
                    type="button"
                    aria-selected={previewLang === lang}
                    onClick={() => setPreviewLang(lang)}
                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      previewLang === lang
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100'
                    }`}
                  >
                    {PREVIEW_SCENARIOS[lang].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulated Dashboard Window */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1629] overflow-hidden vb-card-shadow vb-surface">
              {/* Browser Window Top Strip */}
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 bg-slate-50 dark:bg-[#0B1020]">
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono">
                  <span>VoiceBridge Control Center</span>
                  <span aria-hidden="true">/</span>
                  <span className="text-cyan-700 dark:text-cyan-400">{activeScenario.site}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span>Chrome Bridge: Connected</span>
                  <span aria-hidden="true">·</span>
                  <span>Safety Gate: Active</span>
                </div>
              </div>

              {/* Preview Body */}
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
                {/* Spoken Command + Execution Trace */}
                <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 vb-muted">
                      Spoken User Command
                    </p>
                    <p className="text-lg sm:text-xl font-medium text-slate-950 dark:text-white leading-snug">
                      {activeScenario.command}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 vb-muted">
                      Live Browser Execution Steps
                    </p>
                    {activeScenario.steps.map((step, idx) => (
                      <div key={step} className="flex items-start gap-3">
                        <span className="font-mono text-xs text-cyan-700 dark:text-cyan-400 mt-0.5 tabular-nums">
                          0{idx + 1}
                        </span>
                        <span className="text-sm text-slate-700 dark:text-slate-200">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Assistant Spoken Reply + CTA */}
                <div className="lg:col-span-5 p-6 sm:p-8 bg-violet-50/45 dark:bg-[#0C1223] flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-violet-700 dark:text-violet-300">
                      <Volume2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                      <span>Assistant Audio Response</span>
                    </div>
                    <p className="text-base text-slate-800 dark:text-slate-100 leading-relaxed">
                      {activeScenario.reply}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
                      Try the live chatbot &amp; assistant
                    </span>
                    <Link
                      to="/voice-assistant"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <span>Open Assistant</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section id="features" className="py-16 lg:py-24 border-b border-slate-200/80 dark:border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-semibold text-cyan-700 dark:text-cyan-400 mb-2">
                Core Capabilities
              </p>
              <h2
                className="font-display font-bold text-slate-950 dark:text-white tracking-tight mb-4"
                style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
              >
                Built for calm, accurate web control without keyboard strain
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed vb-muted">
                Every capability pairs natural speech comprehension with predictable safety checks so
                you always remain in command of the browser.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.number}
                    className={`rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-violet-300 dark:hover:border-slate-700 transition-colors vb-card-shadow vb-surface ${feature.span}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-5">
                        <span className="font-mono text-sm font-medium text-cyan-700 dark:text-cyan-400 tabular-nums">
                          {feature.number}.
                        </span>
                        <div className="w-9 h-9 rounded-lg bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-400/25 flex items-center justify-center text-violet-700 dark:text-violet-300">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white mb-2.5">
                        {feature.title}
                      </h3>
                      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed vb-muted">
                        {feature.description}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 vb-muted">
                      {feature.detail}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works — Connected 3-Part Architecture */}
        <section
          id="how-it-works"
          className="py-16 lg:py-24 border-b border-slate-200/80 dark:border-slate-800/70 bg-white/70 dark:bg-[#0B1020]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-semibold text-cyan-700 dark:text-cyan-400 mb-2">
                Three Connected Parts
              </p>
              <h2
                className="font-display font-bold text-slate-950 dark:text-white tracking-tight mb-4"
                style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
              >
                How VoiceBridge connects your voice to live websites
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1629] p-7 vb-card-shadow vb-surface">
                <span className="font-mono text-xs text-cyan-700 dark:text-cyan-400 block mb-3">
                  01. Control Center
                </span>
                <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white mb-3">
                  Your Web Accessibility Hub
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5 vb-muted">
                  Tailor speech speed, text scaling, high-contrast surfaces, and preferred languages
                  once. Review every executed command and safety log in a single timeline.
                </p>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>Instant text-size and contrast presets</span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1629] p-7 vb-card-shadow vb-surface">
                <span className="font-mono text-xs text-cyan-700 dark:text-cyan-400 block mb-3">
                  02. Chrome Extension
                </span>
                <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white mb-3">
                  Direct Webpage Bridge
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5 vb-muted">
                  The lightweight browser extension maps buttons, inputs, tables, and landmarks on
                  the active tab—only on websites you explicitly permit.
                </p>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Chrome className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" aria-hidden="true" />
                  <span>Per-domain permission toggles</span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1629] p-7 vb-card-shadow vb-surface">
                <span className="font-mono text-xs text-cyan-700 dark:text-cyan-400 block mb-3">
                  03. Intelligent Execution
                </span>
                <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white mb-3">
                  Context-Aware Safety Engine
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5 vb-muted">
                  Understands intent across English, Telugu, and Hindi, fills forms cleanly, catches
                  validation errors, and pauses on sensitive submissions until you confirm.
                </p>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>Mandatory pause before payments or sends</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Accessibility-Focused Use Cases */}
        <section id="use-cases" className="py-16 lg:py-24 border-b border-slate-200/80 dark:border-slate-800/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-semibold text-cyan-700 dark:text-cyan-400 mb-2">
                Designed With Real Needs
              </p>
              <h2
                className="font-display font-bold text-slate-950 dark:text-white tracking-tight mb-4"
                style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
              >
                Everyday independence across diverse accessibility needs
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {/* Use Case 1 */}
              <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1629] p-6 sm:p-7 flex flex-col justify-between gap-6 vb-card-shadow vb-surface">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                      Visual Impairments
                    </p>
                    <div className="w-9 h-9 rounded-lg bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-400/25 flex items-center justify-center text-cyan-700 dark:text-cyan-300">
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                    Skip navigation clutter and hear what matters
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed vb-muted">
                    Instead of tabbing through dozens of banner links, ask VoiceBridge to
                    summarize the main article, read table totals, or jump straight to the booking
                    button.
                  </p>

                  <div className="rounded-xl bg-slate-50 dark:bg-[#141D35] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Voice Navigation Example
                    </p>
                    <p className="text-sm text-slate-900 dark:text-slate-100">
                      “Summarize the policy page and read the cancellation deadline.”
                    </p>
                    <p className="text-xs text-cyan-700 dark:text-cyan-400">
                      Skips sidebars · Speaks 3 concise takeaways
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 vb-muted">
                  Adjustable speech cadence from 0.75x to 2.0x
                </p>
              </article>

              {/* Use Case 2 */}
              <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1629] p-6 sm:p-7 flex flex-col justify-between gap-6 vb-card-shadow vb-surface">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                      Mobility &amp; Temporary Injuries
                    </p>
                    <div className="w-9 h-9 rounded-lg bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-400/25 flex items-center justify-center text-violet-700 dark:text-violet-300">
                      <Hand className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                    Complete multi-page forms without touching a mouse
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed vb-muted">
                    Ideal for chronic motor conditions, carpal tunnel recovery, or temporary arm
                    injuries. Dictate form answers, scroll smoothly, and review fields verbally.
                  </p>

                  <div className="rounded-xl bg-slate-50 dark:bg-[#141D35] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Form Assistance Example
                    </p>
                    <p className="text-sm text-slate-900 dark:text-slate-100">
                      “Fill my contact details and pause before submitting.”
                    </p>
                    <p className="text-xs text-cyan-700 dark:text-cyan-400">
                      Maps 5 inputs · Waits for verbal approval
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 vb-muted">
                  Hands-free wake phrase &amp; single-click pause
                </p>
              </article>

              {/* Use Case 3 */}
              <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1629] p-6 sm:p-7 flex flex-col justify-between gap-6 vb-card-shadow vb-surface">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                      Multilingual &amp; Interface Clarity
                    </p>
                    <div className="w-9 h-9 rounded-lg bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-400/25 flex items-center justify-center text-cyan-700 dark:text-cyan-300">
                      <Globe2 className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                    Make government, healthcare, and banking portals approachable
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed vb-muted">
                    For elders and users who feel overwhelmed by dense English-only portals,
                    VoiceBridge translates instructions and reads form errors clearly in Telugu or
                    Hindi.
                  </p>

                  <div className="rounded-xl bg-slate-50 dark:bg-[#141D35] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Multilingual Spoken Guidance
                    </p>
                    <p className="text-sm text-slate-900 dark:text-slate-100">
                      “మీ చిరునామా వివరాలను నింపాను. సబ్మిట్ చేయడానికి ముందు దయచేసి నిర్ధారించండి.”
                    </p>
                    <p className="text-xs text-cyan-700 dark:text-cyan-400">
                      “I filled your address details. Please confirm before submitting.”
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 vb-muted">
                  Plain-language error recovery on every form
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-16 lg:py-20 bg-white/70 dark:bg-[#0B1020]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2
              className="font-display font-bold text-slate-950 dark:text-white tracking-tight mb-4"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', textWrap: 'balance' }}
            >
              Experience a calmer, voice-first web today
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-8 vb-muted">
              Open the interactive VoiceBridge control center, chat with our AI companion, test
              multilingual voice commands, and customize accessibility settings.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={handlePrimaryCta}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold transition-colors cursor-pointer shadow-sm"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <Link
                to="/voice-assistant"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-[#0F1629] hover:bg-slate-50 dark:hover:bg-[#161F38] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-medium transition-colors vb-card-shadow"
              >
                <Mic className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <span>Try Chat &amp; Voice</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-[#F6F7FB] dark:bg-[#080C18] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <Logo />
            <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
              Voice-first web accessibility control center.
            </p>
          </div>
          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-400"
          >
            <Link to="/login" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Create Account
            </Link>
            <Link to="/dashboard" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Dashboard
            </Link>
            <Link to="/extension" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Chrome Extension
            </Link>
            <Link
              to="/settings/accessibility"
              className="hover:text-slate-950 dark:hover:text-white transition-colors"
            >
              Accessibility
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
};
