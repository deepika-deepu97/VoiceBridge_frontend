import React, { useState } from 'react';
import { Check, Moon, RotateCcw, Sun, Volume2 } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { LANGUAGE_LABELS, VOICE_OPTIONS } from '../data/mockData';
import { speakText } from '../services/speechService';
import { LanguageCode, TextSizeOption, ThemeMode } from '../types/voicebridge';

export const AccessibilitySettingsPage: React.FC = () => {
  const { accessibility, updateAccessibility, resetAccessibility, showToast } = useAppState();
  const [testingVoiceId, setTestingVoiceId] = useState<string | null>(null);

  const handleTestVoice = (voiceId: string, sampleText: string) => {
    setTestingVoiceId(voiceId);
    speakText(sampleText, {
      language: accessibility.preferredLanguage,
      rate: accessibility.speechSpeed,
    });

    window.setTimeout(() => {
      setTestingVoiceId((curr) => (curr === voiceId ? null : curr));
    }, 2400);
  };

  const handleSave = () => {
    showToast('Accessibility settings saved and applied across VoiceBridge.', 'success');
  };

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header Action Strip */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 vb-card-shadow vb-surface">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            Visual, Speech &amp; Navigation Preferences
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 vb-muted">
            Changes preview immediately across the interface and persist locally for your profile.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={resetAccessibility}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#12192E] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-sm"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Save Settings</span>
          </button>
        </div>
      </div>

      {/* Speech Speed & Voice Selection */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 space-y-6 vb-card-shadow vb-surface">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Speech Output &amp; Voice Selection
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 vb-muted">
            Tune speaking cadence and choose the clearest voice profile for your hearing comfort.
          </p>
        </div>

        {/* Speech Speed Slider */}
        <div className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="speech-speed-range"
              className="text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              Speech Speed
            </label>
            <span className="font-mono text-sm font-semibold text-cyan-700 dark:text-cyan-400 tabular-nums">
              {accessibility.speechSpeed.toFixed(2)}x
            </span>
          </div>
          <input
            id="speech-speed-range"
            type="range"
            min={0.75}
            max={2.0}
            step={0.05}
            value={accessibility.speechSpeed}
            onChange={(e) =>
              updateAccessibility({ speechSpeed: parseFloat(e.target.value) })
            }
            className="w-full accent-violet-600 cursor-pointer"
          />
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 vb-muted">
            <span>0.75x (Deliberate)</span>
            <span>1.0x (Standard)</span>
            <span>1.5x (Brisk)</span>
            <span>2.0x (Rapid)</span>
          </div>
        </div>

        {/* Voice Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {VOICE_OPTIONS.map((voice) => {
            const isSelected = accessibility.voiceId === voice.id;
            const isPlaying = testingVoiceId === voice.id;
            return (
              <div
                key={voice.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-4 transition-colors ${
                  isSelected
                    ? 'bg-violet-50/70 dark:bg-violet-600/12 border-violet-300 dark:border-violet-500/50'
                    : 'bg-slate-50/70 dark:bg-[#080C18] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-base font-semibold text-slate-950 dark:text-white">
                      {voice.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
                      {voice.tone} · {voice.languages.join(', ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateAccessibility({ voiceId: voice.id })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-violet-600 text-white'
                        : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {isSelected ? 'Selected' : 'Select'}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 vb-muted">
                    “{voice.sample}”
                  </p>
                  <button
                    type="button"
                    onClick={() => handleTestVoice(voice.id, voice.sample)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#12192E] hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-cyan-700 dark:text-cyan-300 shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isPlaying ? 'Playing...' : 'Preview'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Theme, Display & Visual Accessibility */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 space-y-5 vb-card-shadow vb-surface">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Theme, Display &amp; Motion
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 vb-muted">
            Switch between soft-lavender Light Mode and deep-navy Dark Mode, adjust typography scale,
            contrast borders, and animation behavior.
          </p>
        </div>

        {/* Light / Dark Mode Selector */}
        <div className="space-y-2.5">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Interface Theme</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                {
                  id: 'light',
                  label: 'Light Mode',
                  detail: 'Soft alabaster & lavender surfaces with crisp navy text',
                  icon: Sun,
                },
                {
                  id: 'dark',
                  label: 'Dark Mode',
                  detail: 'Calm deep navy canvas with soft cyan & violet highlights',
                  icon: Moon,
                },
              ] as { id: ThemeMode; label: string; detail: string; icon: React.ComponentType<{ className?: string }> }[]
            ).map((opt) => {
              const Icon = opt.icon;
              const active = accessibility.theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateAccessibility({ theme: opt.id })}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                    active
                      ? 'bg-violet-50/80 dark:bg-violet-600/15 border-violet-300 dark:border-violet-500/50 text-slate-950 dark:text-white'
                      : 'bg-slate-50 dark:bg-[#080C18] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <Icon className="w-5 h-5 text-violet-600 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-sm">{opt.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 vb-muted">
                      {opt.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Text Size */}
        <div className="space-y-2.5 pt-2">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Text Size</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                { id: 'standard', label: 'Standard', detail: '16px base scale' },
                { id: 'large', label: 'Large', detail: '18px base scale (+12.5%)' },
                { id: 'extra-large', label: 'Extra Large', detail: '20px base scale (+25%)' },
              ] as { id: TextSizeOption; label: string; detail: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateAccessibility({ textSize: opt.id })}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  accessibility.textSize === opt.id
                    ? 'bg-violet-50/80 dark:bg-violet-600/15 border-violet-300 dark:border-violet-500/50 text-slate-950 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#080C18] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <p className="font-semibold text-sm">{opt.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 vb-muted">
                  {opt.detail}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* High Contrast & Reduced Motion Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <label className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-800 p-4 flex items-start justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-slate-950 dark:text-white">
                High Contrast Mode
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed vb-muted">
                Switches surfaces to pure black with crisp white text and stronger element borders.
              </p>
            </div>
            <input
              type="checkbox"
              checked={accessibility.highContrast}
              onChange={(e) => updateAccessibility({ highContrast: e.target.checked })}
              className="mt-1 w-5 h-5 accent-cyan-500 cursor-pointer shrink-0"
            />
          </label>

          <label className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-800 p-4 flex items-start justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-slate-950 dark:text-white">Reduced Motion</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed vb-muted">
                Pauses animated waveforms, 3D motion, and smooth scroll transitions.
              </p>
            </div>
            <input
              type="checkbox"
              checked={accessibility.reducedMotion}
              onChange={(e) => updateAccessibility({ reducedMotion: e.target.checked })}
              className="mt-1 w-5 h-5 accent-cyan-500 cursor-pointer shrink-0"
            />
          </label>
        </div>
      </section>

      {/* Preferred Language & Voice Activation */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 space-y-5 vb-card-shadow vb-surface">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Language &amp; Voice Activation
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 vb-muted">
            Configure your primary spoken language and hands-free activation guardrails.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="pref-language-select"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-2"
            >
              Preferred Spoken Language
            </label>
            <select
              id="pref-language-select"
              value={accessibility.preferredLanguage}
              onChange={(e) =>
                updateAccessibility({ preferredLanguage: e.target.value as LanguageCode })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
            >
              {(['en', 'te', 'hi'] as LanguageCode[]).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code].name} ({LANGUAGE_LABELS[code].nativeName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="wake-phrase-select"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-2"
            >
              Hands-Free Wake Phrase
            </label>
            <select
              id="wake-phrase-select"
              disabled={!accessibility.wakeWordEnabled}
              value={accessibility.wakePhrase}
              onChange={(e) =>
                updateAccessibility({
                  wakePhrase: e.target.value as typeof accessibility.wakePhrase,
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-50"
            >
              <option value="Hey VoiceBridge">Hey VoiceBridge</option>
              <option value="Bridge Listen">Bridge Listen</option>
              <option value="Assist Mode">Assist Mode</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-950 dark:text-white">
                Enable Hands-Free Wake Word
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
                Begin listening automatically when your wake phrase is spoken.
              </p>
            </div>
            <input
              type="checkbox"
              checked={accessibility.wakeWordEnabled}
              onChange={(e) => updateAccessibility({ wakeWordEnabled: e.target.checked })}
              className="w-5 h-5 accent-violet-600 cursor-pointer shrink-0"
            />
          </label>

          <label className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-950 dark:text-white">
                Auto-Read Page Error Alerts
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
                Speak validation errors and form warnings aloud immediately.
              </p>
            </div>
            <input
              type="checkbox"
              checked={accessibility.autoReadPageAlerts}
              onChange={(e) => updateAccessibility({ autoReadPageAlerts: e.target.checked })}
              className="w-5 h-5 accent-violet-600 cursor-pointer shrink-0"
            />
          </label>

          <label className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-950 dark:text-white">
                Confirm Sensitive Actions Before Clicking
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
                Always pause before payments, account deletions, or final form submissions.
              </p>
            </div>
            <input
              type="checkbox"
              checked={accessibility.confirmSensitiveActions}
              onChange={(e) =>
                updateAccessibility({ confirmSensitiveActions: e.target.checked })
              }
              className="w-5 h-5 accent-violet-600 cursor-pointer shrink-0"
            />
          </label>
        </div>
      </section>
    </div>
  );
};
