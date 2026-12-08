import React from 'react';

interface MasteryRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export const MasteryRing: React.FC<MasteryRingProps> = ({
  percent,
  size = 24,
  strokeWidth = 2.5,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (clamped / 100) * circumference;
  const isComplete = clamped >= 100;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={`shrink-0 ${className}`}
      aria-label={`${clamped}% mastery`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill={isComplete ? 'rgba(52, 211, 153, 0.14)' : 'none'}
        stroke="var(--cwk-border-strong)"
        strokeWidth={strokeWidth}
      />
      {clamped > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={isComplete ? 'var(--cwk-mint)' : 'var(--cwk-pink)'}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      )}
      {isComplete && size >= 20 && (
        <path
          d={`M ${size * 0.34} ${size * 0.51} L ${size * 0.45} ${size * 0.62} L ${size * 0.67} ${size * 0.39}`}
          fill="none"
          stroke="var(--cwk-mint)"
          strokeWidth={Math.max(1.8, strokeWidth * 0.85)}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};
