import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, LogOut, Shield } from 'lucide-react';
import { UserAvatar } from '../components/UserAvatar';
import { useAppState } from '../context/AppStateContext';

export const ProfilePage: React.FC = () => {
  const {
    user,
    notifications,
    sessions,
    defaultLandingRoute,
    historyRetentionDays,
    twoFactorEnabled,
    updateUser,
    updateNotifications,
    setDefaultLandingRoute,
    setHistoryRetentionDays,
    toggleTwoFactor,
    revokeSession,
    logout,
    showToast,
  } = useAppState();
  const navigate = useNavigate();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [accessibilityProfile, setAccessibilityProfile] = useState(user.accessibilityProfile);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setProfileError('Name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setProfileError('Enter a valid email address.');
      return;
    }
    setProfileError(null);
    updateUser({
      name: name.trim(),
      email: email.trim(),
      accessibilityProfile,
    });
    showToast('Profile information updated.', 'success');
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setPasswordError(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showToast('Account password updated (simulated).', 'success');
  };

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="max-w-5xl space-y-6">
      {/* User Profile Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 sm:p-7 vb-card-shadow vb-surface">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-4">
            <UserAvatar name={user.name} size="lg" />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                {user.name}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 vb-muted">
                {user.email} · Member since {user.joinedDate}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#12192E] hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="pt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-focus"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
            >
              Accessibility Focus
            </label>
            <select
              id="profile-focus"
              value={accessibilityProfile}
              onChange={(e) => setAccessibilityProfile(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="Hands-Free Navigation & Screen Context">
                Hands-Free Navigation &amp; Screen Context
              </option>
              <option value="Visual Impairment & Audio Summaries">
                Visual Impairment &amp; Audio Summaries
              </option>
              <option value="Mobility & Repetitive Strain Relief">
                Mobility &amp; Repetitive Strain Relief
              </option>
              <option value="Multilingual Portal Assistance">
                Multilingual Portal Assistance
              </option>
            </select>
          </div>

          {profileError && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{profileError}</span>
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors cursor-pointer shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      </section>

      {/* Account Preferences & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 space-y-5 vb-card-shadow vb-surface">
          <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Account Preferences
          </h3>

          <div>
            <label
              htmlFor="default-landing-select"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
            >
              Default Screen After Sign-In
            </label>
            <select
              id="default-landing-select"
              value={defaultLandingRoute}
              onChange={(e) => {
                setDefaultLandingRoute(e.target.value);
                showToast('Default start screen updated.', 'info');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="/dashboard">Main Control Dashboard</option>
              <option value="/voice-assistant">AI Chat &amp; Voice Assistant</option>
              <option value="/history">Activity History</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="retention-select"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
            >
              Activity History Retention
            </label>
            <select
              id="retention-select"
              value={historyRetentionDays}
              onChange={(e) => {
                setHistoryRetentionDays(Number(e.target.value));
                showToast('History retention policy updated.', 'info');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value={30}>30 Days</option>
              <option value={90}>90 Days</option>
              <option value={365}>1 Year</option>
            </select>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 space-y-4 vb-card-shadow vb-surface">
          <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Notification Settings
          </h3>
          <div className="space-y-3">
            {(
              [
                {
                  key: 'taskFailureAlerts',
                  label: 'Task Failure & Recovery Alerts',
                  desc: 'Notify when a webpage interrupts a scheduled action.',
                },
                {
                  key: 'extensionDisconnectAlerts',
                  label: 'Chrome Extension Disconnect Warnings',
                  desc: 'Alert when browser bridge loses contact with active tabs.',
                },
                {
                  key: 'weeklyUsageDigest',
                  label: 'Weekly Accessibility Summary',
                  desc: 'Receive a concise email overview of completed voice tasks.',
                },
                {
                  key: 'safetyConfirmationReminders',
                  label: 'Safety Confirmation Summaries',
                  desc: 'Log confirmations whenever a sensitive submission is approved.',
                },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-4 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-3.5 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-medium text-slate-950 dark:text-white">{item.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications[item.key]}
                  onChange={(e) => {
                    updateNotifications({ [item.key]: e.target.checked });
                    showToast('Notification preference updated.', 'info');
                  }}
                  className="mt-1 w-4 h-4 accent-violet-600 cursor-pointer shrink-0"
                />
              </label>
            ))}
          </div>
        </section>
      </div>

      {/* Security Settings */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1629] p-6 space-y-6 vb-card-shadow vb-surface">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                Security Settings
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
                Manage password protection, two-factor verification, and active browser sessions.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTwoFactor}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              twoFactorEnabled
                ? 'bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {twoFactorEnabled ? '2FA Enabled' : 'Enable 2FA'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleUpdatePassword} className="lg:col-span-6 space-y-3.5">
            <h4 className="text-sm font-semibold text-slate-950 dark:text-white">
              Update Password
            </h4>
            <div>
              <label
                htmlFor="curr-pass"
                className="block text-xs text-slate-600 dark:text-slate-300 mb-1"
              >
                Current Password
              </label>
              <input
                id="curr-pass"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="new-pass"
                className="block text-xs text-slate-600 dark:text-slate-300 mb-1"
              >
                New Password
              </label>
              <input
                id="new-pass"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="confirm-pass"
                className="block text-xs text-slate-600 dark:text-slate-300 mb-1"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-pass"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            {passwordError && (
              <p role="alert" className="text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{passwordError}</span>
              </p>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Update Password
            </button>
          </form>

          <div className="lg:col-span-6 space-y-3">
            <h4 className="text-sm font-semibold text-slate-950 dark:text-white">
              Active Sessions
            </h4>
            <div className="space-y-2.5">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200/80 dark:border-slate-800 p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-950 dark:text-white truncate">
                      {session.device}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted">
                      {session.location} · {session.lastActive}
                    </p>
                  </div>
                  {session.current ? (
                    <span className="text-xs font-semibold text-cyan-700 dark:text-cyan-400 shrink-0">
                      Current
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => revokeSession(session.id)}
                      className="text-xs font-semibold text-rose-600 dark:text-rose-300 hover:text-rose-500 dark:hover:text-rose-200 cursor-pointer shrink-0"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
