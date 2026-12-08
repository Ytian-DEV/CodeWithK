import React from 'react';

export type StatPillType = 'xp' | 'streak' | 'badge' | 'live' | 'planned';

interface StatPillProps {
  type: StatPillType;
  label: string;
  className?: string;
}

const STYLE_MAP: Record<StatPillType, string> = {
  xp: 'bg-[#261D0F] border-[#614716] text-[#FEF3C7]',
  streak: 'bg-[#2B1712] border-[#6E3021] text-[#FFEDD5]',
  badge: 'bg-[#2A1722] border-[#6E324F] text-[#FCE7F3]',
  live: 'bg-[#0E261E] border-[#1F5C46] text-[#D1FAE5]',
  planned: 'bg-[#1D1B26] border-[#3A3648] text-[#D4CFE0]',
};

const ICON_MAP: Record<StatPillType, React.ReactNode> = {
  xp: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" fill="#FBBF24" />
    </svg>
  ),
  streak: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.5c2 3.5 5.5 6 5.5 10.5a5.5 5.5 0 11-11 0c0-2.5 1.2-4.8 2.8-6.4 0 2.2 1.4 3.2 2.7 3.2-.8-2.3 0-5.3 0-7.3z"
        fill="#FB923C"
      />
    </svg>
  ),
  badge: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="9" r="5.5" stroke="#F6A9C6" strokeWidth="2.2" />
      <path d="M9 14l-1.5 7 4.5-2.2L16.5 21 15 14" stroke="#F6A9C6" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  ),
  live: (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <circle cx="6" cy="6" r="5.5" fill="#34D399" fillOpacity="0.25" />
      <circle cx="6" cy="6" r="3" fill="#34D399" />
    </svg>
  ),
  planned: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="#9B96A8" strokeWidth="2.2" />
      <path d="M12 7v5l3.5 2" stroke="#9B96A8" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  ),
};

export const StatPill: React.FC<StatPillProps> = ({ type, label, className = '' }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap ${STYLE_MAP[type]} ${className}`}
    >
      {ICON_MAP[type]}
      <span className="font-mono">{label}</span>
    </span>
  );
};
