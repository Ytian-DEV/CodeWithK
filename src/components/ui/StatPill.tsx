import React from 'react';

export type StatPillType = 'xp' | 'streak' | 'badge' | 'live' | 'planned';

interface StatPillProps {
  type: StatPillType;
  label: string;
  className?: string;
}

const STYLE_MAP: Record<StatPillType, string> = {
  xp: 'bg-[var(--cwk-pill-xp-bg)] border-[var(--cwk-pill-xp-border)] text-[var(--cwk-pill-xp-ink)]',
  streak:
    'bg-[var(--cwk-pill-streak-bg)] border-[var(--cwk-pill-streak-border)] text-[var(--cwk-pill-streak-ink)]',
  badge:
    'bg-[var(--cwk-pill-badge-bg)] border-[var(--cwk-pill-badge-border)] text-[var(--cwk-pill-badge-ink)]',
  live: 'bg-[var(--cwk-pill-live-bg)] border-[var(--cwk-pill-live-border)] text-[var(--cwk-pill-live-ink)]',
  planned:
    'bg-[var(--cwk-pill-planned-bg)] border-[var(--cwk-pill-planned-border)] text-[var(--cwk-pill-planned-ink)]',
};

const ICON_MAP: Record<StatPillType, React.ReactNode> = {
  xp: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" fill="#F59E0B" />
    </svg>
  ),
  streak: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.5c2 3.5 5.5 6 5.5 10.5a5.5 5.5 0 11-11 0c0-2.5 1.2-4.8 2.8-6.4 0 2.2 1.4 3.2 2.7 3.2-.8-2.3 0-5.3 0-7.3z"
        fill="#D9677F"
      />
    </svg>
  ),
  badge: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="9" r="5.5" stroke="#EC4899" strokeWidth="2.2" />
      <path
        d="M9 14l-1.5 7 4.5-2.2L16.5 21 15 14"
        stroke="#EC4899"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  ),
  live: (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <circle cx="6" cy="6" r="5.5" fill="#10B981" fillOpacity="0.25" />
      <circle cx="6" cy="6" r="3" fill="#10B981" />
    </svg>
  ),
  planned: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.2" opacity="0.7" />
      <path d="M12 7v5l3.5 2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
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
