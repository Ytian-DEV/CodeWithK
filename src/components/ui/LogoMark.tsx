import React from 'react';

interface LogoMarkProps {
  variant?: 'dark' | 'light';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { w: 40, h: 25, text: 'text-base' },
  md: { w: 48, h: 30, text: 'text-lg' },
  lg: { w: 56, h: 35, text: 'text-xl' },
} as const;

/**
 * Official CodeWithK 06 · Split Keycap (</ck>) mark.
 * Strict 1.6:1 aspect ratio; warm orange accent keycap adapts across light & dark surfaces.
 */
export const LogoMark: React.FC<LogoMarkProps> = ({
  variant = 'light',
  showWordmark = false,
  size = 'md',
  className = '',
}) => {
  const dims = SIZE_MAP[size];
  const accentFill = variant === 'dark' ? '#F48452' : '#E86A33';
  const mainFill = variant === 'dark' ? '#F8F7FA' : '#1C1917';
  const wordmarkColor = variant === 'dark' ? 'text-[#F8F7FA]' : 'text-[#1C1917]';

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width={dims.w}
        height={dims.h}
        viewBox="0 0 160 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="CodeWithK Split Keycap Logo"
        className="shrink-0"
      >
        <path
          fill={accentFill}
          fillRule="evenodd"
          d="M 26 10 L 55 10 L 35 90 L 26 90 C 12 90 6 84 6 70 L 6 30 C 6 16 12 10 26 10 Z M 30 34 L 14 50 L 30 66 L 34.5 61.5 L 23 50 L 34.5 38.5 Z"
        />
        <path
          fill={mainFill}
          fillRule="evenodd"
          d="M 65 10 L 134 10 C 148 10 154 16 154 30 L 154 70 C 154 84 148 90 134 90 L 45 90 Z M 89.9 41.5 A 15.5 15.5 0 1 0 89.9 61.5 L 84.1 56.6 A 8 8 0 1 1 84.1 46.4 Z M 95 28 L 102.5 28 L 102.5 48.5 L 112 37 L 120.5 37 L 108 50.5 L 121 66 L 112 66 L 102.5 54 L 102.5 66 L 95 66 Z M 130 34 L 146 50 L 130 66 L 125.5 61.5 L 137 50 L 125.5 38.5 Z"
        />
      </svg>
      {showWordmark && (
        <span className={`font-display font-bold tracking-[-0.03em] ${dims.text} ${wordmarkColor}`}>
          CodeWithK
        </span>
      )}
    </span>
  );
};
