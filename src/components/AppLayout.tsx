import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Chrome,
  History,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  Sliders,
  User,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { LANGUAGE_LABELS } from '../data/mockData';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { UserAvatar } from './UserAvatar';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/voice-assistant', label: 'Chat & Voice', icon: Mic },
  { to: '/history', label: 'Activity History', icon: History },
  { to: '/settings/accessibility', label: 'Accessibility', icon: Sliders },
  { to: '/extension', label: 'Chrome Extension', icon: Chrome },
  { to: '/profile', label: 'Profile & Account', icon: User },
];

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Control Center',
  '/voice-assistant': 'AI Chat & Voice Assistant',
  '/history': 'Activity History',
  '/settings/accessibility': 'Accessibility Settings',
  '/extension': 'Chrome Extension',
  '/profile': 'Profile & Account',
};

export const AppLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, accessibility, extension, toast, dismissToast, logout } = useAppState();
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle = ROUTE_TITLES[location.pathname] ?? 'Control Center';

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] dark:bg-[#080C18] text-slate-900 dark:text-slate-100 flex">
      {/* Skip to main content link for keyboard/screen-reader accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-violet-600 focus:text-white focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white dark:bg-[#0B1020] border-r border-slate-200 dark:border-slate-800/80 vb-surface"
      >
        <div className="h-16 px-6 flex items-center border-b border-slate-200/80 dark:border-slate-800/70">
          <NavLink to="/" className="rounded-md">
            <Logo />
          </NavLink>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-violet-50 dark:bg-violet-600/15 text-violet-900 dark:text-white border border-violet-200 dark:border-violet-500/35'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/50 border border-transparent'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/70 space-y-3">
          <NavLink
            to="/extension"
            className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#11172A] border border-slate-200 dark:border-slate-800/90 hover:border-slate-300 dark:hover:border-slate-700 transition-colors vb-surface"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Activity
                className={`w-4 h-4 shrink-0 ${
                  extension.isConnected
                    ? 'text-cyan-600 dark:text-cyan-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                  Chrome Bridge
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 vb-muted truncate">
                  {extension.isConnected ? 'Connected' : 'Disconnected'}
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0">
              {LANGUAGE_LABELS[accessibility.preferredLanguage].short}
            </span>
          </NavLink>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile Navigation"
            className="relative w-72 max-w-[85vw] bg-white dark:bg-[#0B1020] border-r border-slate-200 dark:border-slate-800 flex flex-col h-full z-10 vb-surface"
          >
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <NavLink to="/" onClick={() => setMobileMenuOpen(false)}>
                <Logo />
              </NavLink>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-violet-50 dark:bg-violet-600/15 text-violet-900 dark:text-white border border-violet-200 dark:border-violet-500/35'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/50 border border-transparent'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleSignOut();
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#080C18]/90 backdrop-blur-sm flex items-center justify-between gap-4 sticky top-0 z-30 vb-surface">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline vb-muted">
                VoiceBridge
              </span>
              <span className="text-slate-300 dark:text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-semibold text-base sm:text-lg text-slate-900 dark:text-slate-100 truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <ThemeToggle />

            {location.pathname !== '/voice-assistant' && (
              <button
                type="button"
                onClick={() => navigate('/voice-assistant')}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Open Chat &amp; Voice</span>
                <span className="sm:hidden">Assistant</span>
              </button>
            )}

            <NavLink
              to="/profile"
              aria-label={`Account profile for ${user.name}`}
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors shrink-0"
            >
              <UserAvatar name={user.name} size="sm" />
              <span className="hidden md:inline text-sm font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap max-w-[140px] truncate">
                {user.name}
              </span>
            </NavLink>
          </div>
        </header>

        {/* Main Viewport */}
        <main id="main-content" className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Live Notification Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] bg-white dark:bg-[#131A2E] border border-slate-200 dark:border-slate-700/90 rounded-xl shadow-2xl px-4 py-3 flex items-start gap-3 vb-surface"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          {toast.type === 'info' && (
            <Info className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          {(toast.type === 'warning' || toast.type === 'error') && (
            <AlertCircle className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          )}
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
    </div>
  );
};
