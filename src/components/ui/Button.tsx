import React from 'react';

type ButtonVariant = 'primary' | 'dark' | 'secondary' | 'ghost' | 'accent';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--cwk-accent)] text-[var(--cwk-on-accent)] border border-[var(--cwk-accent)] hover:brightness-95 shadow-sm',
  dark: 'bg-[var(--cwk-ink)] text-[var(--cwk-bg)] border border-[var(--cwk-ink)] hover:opacity-90',
  accent:
    'bg-[var(--cwk-accent-soft)] text-[var(--cwk-accent-ink)] border border-[var(--cwk-accent)]/30 hover:bg-[var(--cwk-accent)] hover:text-[var(--cwk-on-accent)]',
  secondary:
    'bg-[var(--cwk-surface)] text-[var(--cwk-ink)] border border-[var(--cwk-border)] hover:border-[var(--cwk-border-strong)] hover:bg-[var(--cwk-elevated)]',
  ghost:
    'bg-transparent text-[var(--cwk-muted)] border border-[var(--cwk-border)] hover:text-[var(--cwk-ink)] hover:border-[var(--cwk-border-strong)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-xs',
  md: 'px-4 py-2 text-[13px]',
  lg: 'px-6 py-3 text-sm',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  pill = false,
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}) => {
  const radius = pill ? 'rounded-full' : 'rounded-xl';

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${radius} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"
        />
      )}
      {children}
    </button>
  );
};
