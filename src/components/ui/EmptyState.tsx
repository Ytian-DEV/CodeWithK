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
      className={`flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--cwk-border-strong)] bg-[var(--cwk-surface)] px-6 py-10 text-center ${className}`}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] font-mono text-xs text-[var(--cwk-pink-ink)]">
        0
      </div>
      <div className="max-w-sm space-y-1">
        <h3 className="font-display text-base font-bold text-[var(--cwk-ink)]">{title}</h3>
        <p className="text-[13px] leading-relaxed text-[var(--cwk-muted)]">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
