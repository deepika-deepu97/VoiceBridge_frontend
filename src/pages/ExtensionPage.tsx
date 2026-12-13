import React, { useState } from 'react';
import {
  CheckCircle2,
  Chrome,
  Eye,
  Globe2,
  MousePointerClick,
  RefreshCw,
  ShieldCheck,
  Unplug,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

const EXTENSION_CAPABILITIES = [
  {
    title: 'Semantic Webpage Mapping',
    description:
      'Reads landmark regions, headings, buttons, and accessible form labels on the active Chrome tab.',
    icon: Eye,
  },
  {
    title: 'Guided Form Filling',
    description:
      'Focuses inputs sequentially, populates verified details, and reads back entries before submitting.',
    icon: MousePointerClick,
  },
  {
    title: 'Safe Action Pausing',
    description:
      'Flags checkout, send, and delete buttons so nothing irreversible executes without explicit confirmation.',
    icon: ShieldCheck,
  },
  {
    title: 'Site-Level Permission Control',
    description:
      'Activate VoiceBridge only on trusted domains you approve, keeping private sites untouched.',
    icon: Globe2,
  },
];

export const ExtensionPage: React.FC = () => {
  const { extension, toggleExtensionConnection, toggleSitePermission, showToast } = useAppState();
  const [verifying, setVerifying] = useState(false);

  const handleVerifyBridge = () => {
    setVerifying(true);
    window.setTimeout(() => {
      setVerifying(false);
      showToast(
        extension.isConnected
          ? 'Bridge check passed: active Chrome tab responding normally.'
          : 'Extension is currently disconnected. Click Connect Extension to pair.',
        extension.isConnected ? 'success' : 'warning'
      );
    }, 650);
  };

  return (
    <div className="max-w-5xl space-y-6">
      {/* Connection Status Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 vb-card-shadow vb-surface">
        <div className="flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
              extension.isConnected
                ? 'bg-cyan-50 dark:bg-cyan-500/15 border-cyan-200 dark:border-cyan-400/35 text-cyan-700 dark:text-cyan-300'
                : 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-400/35 text-amber-700 dark:text-amber-300'
            }`}
          >
            {extension.isConnected ? (
              <Chrome className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Unplug className="w-6 h-6" aria-hidden="true" />
            )}
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                VoiceBridge Chrome Extension
              </h2>
              <span
                className={`text-xs font-semibold ${
                  extension.isConnected
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-amber-700 dark:text-amber-300'
                }`}
              >
                {extension.isConnecting
                  ? 'Updating connection...'
                  : extension.isConnected
                  ? 'Connected'
                  : 'Disconnected'}
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 vb-muted">
              {extension.isConnected
                ? `Paired with ${extension.browserName} ${extension.browserVersion}. Active tab: ${extension.activeTabTitle}.`
                : 'Extension bridge is paused. Reconnect to resume live webpage navigation.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={verifying || extension.isConnecting}
            onClick={handleVerifyBridge}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#12192E] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${verifying ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{verifying ? 'Checking...' : 'Check Connection'}</span>
          </button>

          <button
            type="button"
            disabled={extension.isConnecting}
            onClick={toggleExtensionConnection}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
              extension.isConnected
                ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
                : 'bg-violet-600 hover:bg-violet-500 text-white'
            }`}
          >
            {extension.isConnecting
              ? 'Syncing...'
              : extension.isConnected
              ? 'Disconnect Extension'
              : 'Connect Extension'}
          </button>
        </div>
      </section>

      {/* Connected Browser Details */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 vb-card-shadow vb-surface">
        <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white mb-4">
          Connected Browser Details
        </h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-4">
            <dt className="text-slate-500 dark:text-slate-400 mb-1 vb-muted">Browser</dt>
            <dd className="text-sm font-semibold text-slate-950 dark:text-white">
              {extension.browserName}
            </dd>
            <dd className="font-mono text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Build {extension.browserVersion}
            </dd>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-4">
            <dt className="text-slate-500 dark:text-slate-400 mb-1 vb-muted">Extension Version</dt>
            <dd className="text-sm font-semibold text-slate-950 dark:text-white font-mono tabular-nums">
              v{extension.version}
            </dd>
            <dd className="text-slate-500 dark:text-slate-400 mt-0.5 vb-muted">Channel: Stable</dd>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-4">
            <dt className="text-slate-500 dark:text-slate-400 mb-1 vb-muted">Operating System</dt>
            <dd className="text-sm font-semibold text-slate-950 dark:text-white">
              {extension.osName}
            </dd>
            <dd className="text-slate-500 dark:text-slate-400 mt-0.5 vb-muted">
              Desktop Audio Ready
            </dd>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-4">
            <dt className="text-slate-500 dark:text-slate-400 mb-1 vb-muted">Last Sync</dt>
            <dd className="text-sm font-semibold text-cyan-700 dark:text-cyan-400">
              {extension.lastHeartbeat}
            </dd>
            <dd className="text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {extension.activeTabUrl}
            </dd>
          </div>
        </dl>
      </section>

      {/* Installation Instructions + Feature Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Installation Steps */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 space-y-5 vb-card-shadow vb-surface">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Setup &amp; Installation Guide
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 vb-muted">
              Three steps to pair Chrome with your VoiceBridge control center.
            </p>
          </div>

          <ol className="space-y-4">
            <li className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-4 space-y-1">
              <p className="font-mono text-xs text-cyan-700 dark:text-cyan-400">Step 01</p>
              <p className="text-sm font-semibold text-slate-950 dark:text-white">
                Install from Chrome Web Store
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed vb-muted">
                Add the VoiceBridge Browser Bridge extension to Google Chrome or Chromium-based
                browsers.
              </p>
            </li>

            <li className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-4 space-y-1">
              <p className="font-mono text-xs text-cyan-700 dark:text-cyan-400">Step 02</p>
              <p className="text-sm font-semibold text-slate-950 dark:text-white">
                Pin to Browser Toolbar
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed vb-muted">
                Click the Extensions puzzle icon and pin VoiceBridge so you can pause or resume
                listening from any webpage.
              </p>
            </li>

            <li className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-4 space-y-1">
              <p className="font-mono text-xs text-cyan-700 dark:text-cyan-400">Step 03</p>
              <p className="text-sm font-semibold text-slate-950 dark:text-white">
                Approve Trusted Websites
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed vb-muted">
                Enable the domains below where you want VoiceBridge to read page structure and
                assist with forms.
              </p>
            </li>
          </ol>
        </section>

        {/* Feature Overview + Site Permissions */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 vb-card-shadow vb-surface">
            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white mb-4">
              Extension Capabilities
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {EXTENSION_CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2"
                  >
                    <Icon className="w-4 h-4 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
                    <h4 className="text-sm font-semibold text-slate-950 dark:text-white">
                      {cap.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed vb-muted">
                      {cap.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 vb-card-shadow vb-surface">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                  Website Access Permissions
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
                  Toggle which domains the extension can inspect.
                </p>
              </div>
              <CheckCircle2
                className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0"
                aria-hidden="true"
              />
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
              {extension.sitePermissions.map((site) => (
                <div
                  key={site.domain}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-950 dark:text-white truncate">
                      {site.label}
                    </p>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                      {site.domain} · Last active {site.lastActive}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={site.enabled}
                    aria-label={`Toggle extension access on ${site.domain}`}
                    onClick={() => toggleSitePermission(site.domain)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                      site.enabled
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {site.enabled ? 'Allowed' : 'Paused'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
