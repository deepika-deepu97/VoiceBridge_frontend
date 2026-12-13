import React from 'react';

interface RobotAvatarProps {
  size?: 'xs' | 'sm' | 'md';
  isError?: boolean;
  className?: string;
}

export const RobotAvatar: React.FC<RobotAvatarProps> = ({
  size = 'sm',
  isError = false,
  className = '',
}) => {
  const sizeClass =
    size === 'xs'
      ? 'w-7 h-7'
      : size === 'md'
      ? 'w-10 h-10'
      : 'w-9 h-9';

  const eyeColor = isError ? '#FBBF24' : '#38BDF8';

  return (
    <div
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${sizeClass} ${className}`}
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Tilted Soft Metallic Lavender Ear Fins */}
        <ellipse cx="6.5" cy="11.5" rx="2.1" ry="5.2" transform="rotate(-24 6.5 11.5)" fill="#BDAEFF" />
        <ellipse cx="33.5" cy="11.5" rx="2.1" ry="5.2" transform="rotate(24 33.5 11.5)" fill="#BDAEFF" />
        {/* Metallic Lavender-Blue Ear Pods */}
        <rect x="3.5" y="17.5" width="4" height="9" rx="2" fill="#9EBCFF" />
        <rect x="32.5" y="17.5" width="4" height="9" rx="2" fill="#9EBCFF" />
        {/* Glossy Pearl-White Rounded Squircle Head */}
        <rect
          x="6.5"
          y="9.5"
          width="27"
          height="23"
          rx="8.5"
          fill="#F7F4FF"
          stroke="#CBD5E1"
          strokeWidth="1"
        />
        {/* Deep Charcoal Glass Face Display */}
        <rect x="9.8" y="13" width="20.4" height="15.8" rx="5.2" fill="#070912" />
        {/* Expressive Glowing Cyan-Blue Eyes */}
        <rect x="13.6" y="17.5" width="3.8" height="5.2" rx="1.9" fill={eyeColor} />
        <rect x="22.6" y="17.5" width="3.8" height="5.2" rx="1.9" fill={eyeColor} />
        <circle cx="14.9" cy="19.1" r="0.85" fill="#FFFFFF" />
        <circle cx="23.9" cy="19.1" r="0.85" fill="#FFFFFF" />
        {/* Tiny Friendly Smile */}
        {isError ? (
          <path
            d="M17.5 25.8C18.5 24.6 21.5 24.6 22.5 25.8"
            stroke={eyeColor}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M17.4 24.7C18.6 26.2 21.4 26.2 22.6 24.7"
            stroke={eyeColor}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  );
};
