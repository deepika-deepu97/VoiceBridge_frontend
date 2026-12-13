import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Chrome,
  Clock,
  Globe2,
  History,
  MessageSquare,
  Mic,
  PauseCircle,
  Sliders,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { MascotState } from '../components/mascot/mascotTypes';
import { VoiceBridgeMascot } from '../components/mascot/VoiceBridgeMascot';
import { useAppState } from '../context/AppStateContext';
import { LANGUAGE_LABELS, VOICE_OPTIONS, WEEKLY_USAGE_DATA } from '../data/mockData';
import { LanguageCode } from '../types/voicebridge';

export const DashboardPage: React.FC = () => {
  const {
    user,
    accessibility,
    extension,
    activities,
    setPreferredLanguage,
    toggleExtensionConnection,
    setPendingVoiceCommand,
    botCustomization,
    openBotStudio,
    showToast,
  } = useAppState();
  const navigate = useNavigate();
  const [welcomeMascotState, setWelcomeMascotState] = useState<MascotState>('idle');

  const handleMascotGreet = () => {
    setWelcomeMascotState('success');
    showToast('VoiceBridge companion is ready whenever you want to chat or speak.', 'info');
    window.setTimeout(() => {
      setWelcomeMascotState('idle');
    }, 1800);
  };

  const completedCount = activities.filter((a) => a.status === 'completed').length;
  const interruptedCount = activities.filter((a) => a.status === 'interrupted').length;
  const failedCount = activities.filter((a) => a.status === 'failed').length;
  const totalCount = activities.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const avgDuration =
    totalCount > 0
      ? (activities.reduce((sum, a) => sum + a.durationSeconds, 0) / totalCount).toFixed(1)
      : '0.0';

  const currentVoice = VOICE_OPTIONS.find((v) => v.id === accessibility.voiceId) ?? VOICE_OPTIONS[0];
  const enabledSitesCount = extension.sitePermissions.filter((s) => s.enabled).length;

  const handleQuickCommand = (command: string) => {
    setPendingVoiceCommand(command);
    navigate('/voice-assistant');
  };

  const handleLanguageChange = (lang: LanguageCode) => {
    setPreferredLanguage(lang);
    showToast(`Preferred assistant language switched to ${LANGUAGE_LABELS[lang].name}.`, 'info');
  };

  const maxWeeklyTasks = Math.max(...WEEKLY_USAGE_DATA.map((d) => d.total));

  return (
    <div className="space-y-6">
      {/* Welcome Message + Floating Companion Beside It + Assistant Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 py-2 flex flex-col justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-cyan-700 dark:text-cyan-400 mb-2">
                Good morning, {user.name.split(' ')[0]}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tracking-tight mb-3">
                Ready for hands-free web navigation
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl vb-muted">
                Your profile is set to{' '}
                <span className="text-slate-950 dark:text-white font-semibold">
                  {LANGUAGE_LABELS[accessibility.preferredLanguage].name}
                </span>{' '}
                with{' '}
                <span className="text-slate-950 dark:text-white font-semibold">
                  {currentVoice.name} ({accessibility.speechSpeed.toFixed(2)}x)
                </span>
                . Start a chat, speak a command, or open any supported webpage in Chrome.
              </p>
            </div>

            <div className="shrink-0 self-center flex flex-col items-center gap-2">
              <VoiceBridgeMascot
                size="compact"
                state={welcomeMascotState}
                customization={botCustomization}
                waveOnMount={true}
                onClick={handleMascotGreet}
              />
              <button
                type="button"
                onClick={openBotStudio}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#111933] hover:bg-violet-50 dark:hover:bg-[#192347] border border-violet-300/70 dark:border-violet-500/40 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-cyan-400" aria-hidden="true" />
                <span>Customize My Bot ✨</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleQuickCommand('Summarize this webpage in plain language')}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#11192E] hover:bg-violet-50 dark:hover:bg-[#1C2745] border border-slate-200 dark:border-slate-700/80 text-xs sm:text-sm text-slate-700 dark:text-slate-200 transition-colors cursor-pointer vb-card-shadow"
            >
              “Summarize this webpage”
            </button>
            <button
              type="button"
              onClick={() =>
                handleQuickCommand('Check my next available follow-up appointment')
              }
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#11192E] hover:bg-violet-50 dark:hover:bg-[#1C2745] border border-slate-200 dark:border-slate-700/80 text-xs sm:text-sm text-slate-700 dark:text-slate-200 transition-colors cursor-pointer vb-card-shadow"
            >
              “Check next appointment”
            </button>
          </div>
        </div>

        {/* Voice & Chat Activation Card */}
        <div className="lg:col-span-5 rounded-2xl border border-violet-200 dark:border-violet-500/35 bg-gradient-to-br from-violet-50 via-white to-cyan-50/70 dark:from-[#151A36] dark:via-[#10162B] dark:to-[#0C1828] p-6 sm:p-7 flex flex-col justify-between gap-5 vb-card-shadow vb-surface">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-300 mb-1.5">
                Voice &amp; AI Chat
              </p>
              <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Open Assistant Companion
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-violet-100 dark:bg-violet-600/25 border border-violet-200 dark:border-violet-400/40 flex items-center justify-center text-violet-700 dark:text-cyan-300 shrink-0">
              <MessageSquare className="w-6 h-6" aria-hidden="true" />
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed vb-muted">
            {accessibility.wakeWordEnabled
              ? `Hands-free wake phrase "${accessibility.wakePhrase}" is enabled. Open the companion stage to chat or speak commands.`
              : 'Push-to-talk mode active. Open the companion stage whenever you want to chat or speak a command.'}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/voice-assistant')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors cursor-pointer shadow-sm"
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span>Start Chat &amp; Voice</span>
            </button>
            <Link
              to="/settings/accessibility"
              aria-label="Configure voice settings"
              className="p-3 rounded-xl bg-white dark:bg-[#0F1629] hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              <Sliders className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Usage Statistics KPI Strip */}
      <section aria-label="Usage Statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-5 vb-card-shadow vb-surface">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 vb-muted">
            Tasks Executed
          </p>
          <p className="font-display text-3xl font-bold text-slate-950 dark:text-white tabular-nums">
            {totalCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 vb-muted">
            Across 4 active web portals
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-5 vb-card-shadow vb-surface">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 vb-muted">
            Completion Rate
          </p>
          <p className="font-display text-3xl font-bold text-cyan-700 dark:text-cyan-400 tabular-nums">
            {completionRate}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 vb-muted">
            {completedCount} completed safely
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-5 vb-card-shadow vb-surface">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 vb-muted">
            Avg. Execution Time
          </p>
          <p className="font-display text-3xl font-bold text-slate-950 dark:text-white tabular-nums">
            {avgDuration}s
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 vb-muted">
            Including safety verification
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-5 vb-card-shadow vb-surface">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 vb-muted">
            Hands-Free Time Saved
          </p>
          <p className="font-display text-3xl font-bold text-violet-700 dark:text-violet-300 tabular-nums">
            4.6 hrs
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 vb-muted">
            Over the last 7 days
          </p>
        </div>
      </section>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Weekly Chart + Recent Activities */}
        <div className="lg:col-span-7 space-y-6">
          {/* Weekly Usage Bar Chart */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 vb-card-shadow vb-surface">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                  7-Day Voice Command Activity
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 vb-muted">
                  Completed vs total initiated tasks per day
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-violet-500" aria-hidden="true" />
                  <span>Completed</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
                  <span>Total</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-3 items-end h-40 pt-2">
              {WEEKLY_USAGE_DATA.map((item) => {
                const totalHeightPct = Math.round((item.total / maxWeeklyTasks) * 100);
                const completedHeightPct = Math.round((item.completed / item.total) * 100);
                return (
                  <div key={item.day} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.completed}
                    </span>
                    <div
                      className="w-full max-w-[36px] bg-slate-100 dark:bg-slate-800/90 rounded-lg overflow-hidden flex flex-col justify-end"
                      style={{ height: `${Math.max(totalHeightPct, 18)}%` }}
                      title={`${item.day}: ${item.completed} of ${item.total} tasks completed`}
                    >
                      <div
                        className="w-full bg-gradient-to-t from-violet-600 to-cyan-400 rounded-t-sm"
                        style={{ height: `${completedHeightPct}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Activities */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] overflow-hidden vb-card-shadow vb-surface">
            <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                  Recent Activities
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
                  Latest voice commands and browser actions
                </p>
              </div>
              <Link
                to="/history"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-cyan-700 dark:text-cyan-400 hover:text-cyan-600 dark:hover:text-cyan-300 whitespace-nowrap"
              >
                <span>View all</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {activities.slice(0, 5).map((activity) => (
                <button
                  key={activity.id}
                  type="button"
                  onClick={() => navigate(`/history?selected=${activity.id}`)}
                  className="w-full text-left px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/35 transition-colors flex items-start justify-between gap-4 cursor-pointer"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {activity.command}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 vb-muted">
                      <span>{activity.website}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activity.date}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {activity.durationSeconds.toFixed(1)}s
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5 text-xs font-medium mt-0.5">
                    {activity.status === 'completed' && (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span className="text-emerald-700 dark:text-emerald-300">Completed</span>
                      </>
                    )}
                    {activity.status === 'interrupted' && (
                      <>
                        <PauseCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                        <span className="text-amber-700 dark:text-amber-300">Interrupted</span>
                      </>
                    )}
                    {activity.status === 'failed' && (
                      <>
                        <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                        <span className="text-rose-700 dark:text-rose-300">Failed</span>
                      </>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right 5 Cols */}
        <div className="lg:col-span-5 space-y-6">
          {/* Task Completion Summary */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 vb-card-shadow vb-surface">
            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white mb-4">
              Task Completion Summary
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-600 dark:text-slate-300">Completed Tasks</span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {completedCount} / {totalCount}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full"
                    style={{
                      width: `${totalCount ? (completedCount / totalCount) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-600 dark:text-slate-300">
                    Interrupted / Paused Safely
                  </span>
                  <span className="font-mono text-amber-700 dark:text-amber-300 tabular-nums">
                    {interruptedCount} / {totalCount}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-500 dark:bg-amber-400 rounded-full"
                    style={{
                      width: `${totalCount ? (interruptedCount / totalCount) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-slate-600 dark:text-slate-300">
                    Failed (Recovery Offered)
                  </span>
                  <span className="font-mono text-rose-700 dark:text-rose-300 tabular-nums">
                    {failedCount} / {totalCount}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-rose-500 dark:bg-rose-400 rounded-full"
                    style={{
                      width: `${totalCount ? (failedCount / totalCount) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Connected Chrome Extension Status */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 vb-card-shadow vb-surface">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-400/25 flex items-center justify-center text-cyan-700 dark:text-cyan-400 shrink-0">
                  <Chrome className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                    Chrome Extension
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
                    {extension.browserName} · v{extension.version}
                  </p>
                </div>
              </div>
              <span
                className={`text-xs font-semibold ${
                  extension.isConnected
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-amber-700 dark:text-amber-300'
                }`}
              >
                {extension.isConnecting
                  ? 'Updating...'
                  : extension.isConnected
                  ? 'Connected'
                  : 'Disconnected'}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 mb-4 leading-relaxed vb-muted">
              {extension.isConnected
                ? `Active on ${enabledSitesCount} approved domains. Current tab: ${extension.activeTabTitle}.`
                : 'Reconnect the extension to let VoiceBridge read and interact with live browser tabs.'}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={extension.isConnecting}
                onClick={toggleExtensionConnection}
                className={`flex-1 py-2 px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                  extension.isConnected
                    ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
                    : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                }`}
              >
                {extension.isConnecting
                  ? 'Syncing...'
                  : extension.isConnected
                  ? 'Disconnect'
                  : 'Connect Bridge'}
              </button>
              <Link
                to="/extension"
                className="py-2 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
              >
                Manage
              </Link>
            </div>
          </div>

          {/* Language Preference + Accessibility Settings Summary */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 space-y-5 vb-card-shadow vb-surface">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Globe2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                  Language Preference
                </h3>
              </div>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#080C18] border border-slate-200 dark:border-slate-800">
                {(['en', 'te', 'hi'] as LanguageCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleLanguageChange(code)}
                    className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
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

            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                  Accessibility Summary
                </h3>
                <Link
                  to="/settings/accessibility"
                  className="text-xs font-semibold text-cyan-700 dark:text-cyan-400 hover:text-cyan-600 dark:hover:text-cyan-300"
                >
                  Customize
                </Link>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800/80 p-3">
                  <dt className="text-slate-500 dark:text-slate-400 mb-0.5 vb-muted">Speech Speed</dt>
                  <dd className="font-mono text-slate-900 dark:text-slate-100 font-medium tabular-nums">
                    {accessibility.speechSpeed.toFixed(2)}x · {currentVoice.name}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800/80 p-3">
                  <dt className="text-slate-500 dark:text-slate-400 mb-0.5 vb-muted">Text Size</dt>
                  <dd className="text-slate-900 dark:text-slate-100 font-medium capitalize">
                    {accessibility.textSize.replace('-', ' ')}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800/80 p-3">
                  <dt className="text-slate-500 dark:text-slate-400 mb-0.5 vb-muted">High Contrast</dt>
                  <dd className="text-slate-900 dark:text-slate-100 font-medium">
                    {accessibility.highContrast ? 'Enabled' : 'Standard'}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800/80 p-3">
                  <dt className="text-slate-500 dark:text-slate-400 mb-0.5 vb-muted">Appearance</dt>
                  <dd className="text-slate-900 dark:text-slate-100 font-medium capitalize">
                    {accessibility.theme} mode
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 vb-card-shadow vb-surface">
            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white mb-3">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/voice-assistant"
                className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-[#151E34] hover:bg-violet-50 dark:hover:bg-[#1B2642] border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 transition-colors"
              >
                <Volume2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
                <span>Chat &amp; Voice</span>
              </Link>
              <Link
                to="/history"
                className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-[#151E34] hover:bg-violet-50 dark:hover:bg-[#1B2642] border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 transition-colors"
              >
                <History className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" aria-hidden="true" />
                <span>Activity Log</span>
              </Link>
              <Link
                to="/settings/accessibility"
                className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-[#151E34] hover:bg-violet-50 dark:hover:bg-[#1B2642] border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 transition-colors"
              >
                <Sliders className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
                <span>Display &amp; Audio</span>
              </Link>
              <Link
                to="/profile"
                className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-[#151E34] hover:bg-violet-50 dark:hover:bg-[#1B2642] border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 transition-colors"
              >
                <Clock className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" aria-hidden="true" />
                <span>Account Settings</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
