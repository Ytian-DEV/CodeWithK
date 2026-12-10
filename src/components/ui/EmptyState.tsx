import React from 'react';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`cwk-refracted-glass relative flex flex-col items-center justify-center gap-3.5 overflow-hidden rounded-[24px] px-6 py-10 text-center ${className}`}
    >
      <div className="cwk-dot-grid pointer-events-none absolute inset-x-0 top-0 h-32 opacity-70" aria-hidden="true" />
      <div className="cwk-sense-orb relative z-10 h-10 w-10 rounded-full" aria-hidden="true" />
      <div className="relative z-10 max-w-sm space-y-1">
        <h3 className="font-display text-base font-bold text-[var(--cwk-ink)]">{title}</h3>
        <p className="text-[13px] leading-relaxed text-[var(--cwk-muted)]">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" pill onClick={onAction} className="relative z-10 mt-1">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
