import React from 'react';

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = '', showWordmark = true }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="28"
          height="28"
          rx="8"
          className="fill-violet-50 dark:fill-[#131A2C]"
        />
        <rect
          x="0.5"
          y="0.5"
          width="27"
          height="27"
          rx="7.5"
          stroke="url(#vb_logo_stroke)"
          strokeOpacity="0.7"
        />
        <path
          d="M7.5 16.5C7.5 12.9101 10.4101 10 14 10C17.5899 10 20.5 12.9101 20.5 16.5"
          stroke="#06B6D4"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M10.5 18V14.5M14 19.5V12.5M17.5 18V14.5"
          stroke="#7C3AED"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="vb_logo_stroke" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8B5CF6" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
      </svg>
      {showWordmark && (
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
          VOICEBRIDGE
        </span>
      )}
    </span>
  );
};
