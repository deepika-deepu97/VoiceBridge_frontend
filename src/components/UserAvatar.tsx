import React from 'react';

interface UserAvatarProps {
  name: string;
  size?: 'sm' | 'lg';
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'VB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  size = 'sm',
  className = '',
}) => {
  const initials = getInitials(name);
  const sizeClasses =
    size === 'lg'
      ? 'w-16 h-16 rounded-2xl text-lg'
      : 'w-8 h-8 rounded-lg text-xs';

  return (
    <div
      aria-hidden="true"
      className={`inline-flex items-center justify-center font-display font-bold tracking-tight bg-gradient-to-br from-violet-100 via-white to-cyan-100 dark:from-violet-600/35 dark:via-[#171E38] dark:to-cyan-500/30 border border-violet-300/70 dark:border-violet-400/35 text-violet-900 dark:text-white shrink-0 ${sizeClasses} ${className}`}
    >
      {initials}
    </div>
  );
};
