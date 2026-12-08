import React from 'react';

export type AchievementId = 'first-script' | 'week-streak' | 'bfgs-master' | 'boss-slayer';

interface AchievementMedalProps {
  id: AchievementId;
  unlocked?: boolean;
  className?: string;
}

const MEDAL_META: Record<
  AchievementId,
  {
    title: string;
    subtitle: string;
    ring: string;
    bg: string;
    icon: React.ReactNode;
  }
> = {
  'first-script': {
    title: 'First Script',
    subtitle: 'Pyodide Run',
    ring: '#F6A9C6',
    bg: '#2A1722',
    icon: (
      <path
        d="M18 20l-4 4 4 4M30 20l4 4-4 4M26 18l-4 12"
        stroke="#F6A9C6"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  'week-streak': {
    title: '7-Day Streak',
    subtitle: 'Consistent',
    ring: '#FBBF24',
    bg: '#261D0F',
    icon: (
      <path
        d="M24 14c2.5 4 6 7 6 12a6 6 0 11-12 0c0-3 1.4-5.5 3-7.2 0 2.3 1.6 3.5 3 3.5-.8-2.5 0-5.8 0-8.3z"
        fill="#FBBF24"
      />
    ),
  },
  'bfgs-master': {
    title: 'BFGS Master',
    subtitle: 'Ch. 04 Lab',
    ring: '#7DD3FC',
    bg: '#10212B',
    icon: (
      <>
        <path d="M14 19c4 0 5 11 10 11s6-8 10-8" stroke="#7DD3FC" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="24" cy="30" r="2.8" fill="#F6A9C6" />
      </>
    ),
  },
  'boss-slayer': {
    title: 'Boss Slayer',
    subtitle: '90%+ Quiz',
    ring: '#34D399',
    bg: '#0E261E',
    icon: (
      <path
        d="M18 24.5l4 4 8-9"
        stroke="#34D399"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
};

export const AchievementMedal: React.FC<AchievementMedalProps> = ({
  id,
  unlocked = true,
  className = '',
}) => {
  const meta = MEDAL_META[id];
  const strokeColor = unlocked ? meta.ring : '#322F3D';
  const containerStyle = unlocked
    ? { backgroundColor: meta.bg, borderColor: meta.ring }
    : undefined;

  return (
    <div
      style={containerStyle}
      className={`flex flex-col items-center justify-center gap-2 rounded-xl border px-3 py-4 text-center transition-colors ${
        unlocked
          ? 'text-[#F8F7FA]'
          : 'border-[var(--cwk-border)] bg-[var(--cwk-elevated)] text-[var(--cwk-muted)] opacity-55'
      } ${className}`}
    >
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <polygon
          points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5"
          fill="#14101A"
          stroke={strokeColor}
          strokeWidth="2"
        />
        <polygon
          points="24,8 38,16 38,32 24,40 10,32 10,16"
          stroke={strokeColor}
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        {meta.icon}
      </svg>
      <div>
        <div className="text-[13px] font-semibold leading-tight">{meta.title}</div>
        <div
          className="mt-0.5 font-mono text-[11px]"
          style={{ color: unlocked ? meta.ring : 'var(--cwk-subtle)' }}
        >
          {unlocked ? meta.subtitle : 'Locked'}
        </div>
      </div>
    </div>
  );
};
