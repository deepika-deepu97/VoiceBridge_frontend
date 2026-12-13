import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  className = '',
  showLabel = false,
}) => {
  const { accessibility, toggleTheme } = useAppState();
  const isDark = accessibility.theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#12192E] hover:bg-slate-100 dark:hover:bg-[#19223D] text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
        showLabel ? 'px-3 py-2 text-xs font-medium' : 'p-2'
      } ${className}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-cyan-400" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4 text-violet-600" aria-hidden="true" />
      )}
      {showLabel && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
    </button>
  );
};
