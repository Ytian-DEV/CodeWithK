import React from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/ui/LogoMark';
import { usePageMeta } from '@/lib/usePageMeta';
import { useUiStore } from '@/store/useUiStore';

export const NotFoundPage: React.FC = () => {
  usePageMeta('404 Page Not Found — CodeWithK');
  const theme = useUiStore((s) => s.theme);
  const logoVariant = theme === 'dark' ? 'dark' : 'light';

  return (
    <div className="cwk-ambient-canvas flex min-h-screen w-full flex-col text-[var(--cwk-ink)]">
      <header className="w-full px-6 py-4 sm:px-10">
        <Link to="/" className="inline-flex items-center">
          <LogoMark variant={logoVariant} showWordmark size="md" />
        </Link>
      </header>

      <main
        style={{ boxShadow: 'var(--cwk-card-shadow)' }}
        className="mx-2.5 mb-3 flex flex-1 items-center justify-center rounded-[28px] border border-[var(--cwk-border)] bg-[var(--cwk-surface-soft)] p-6 text-[var(--cwk-ink)] backdrop-blur-md sm:mx-4 sm:mb-4"
      >
        <div className="w-full max-w-md space-y-5 text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cwk-accent-ink)]">
            Error 404
          </p>
          <h1 className="font-display text-3xl font-bold">Route not found</h1>
          <p className="text-sm text-[var(--cwk-muted)]">
            That page or learning track does not exist yet. Head back to your Dashboard or home
            stage.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/hub"
              className="rounded-full bg-[var(--cwk-accent)] px-5 py-2.5 text-xs font-semibold text-[var(--cwk-on-accent)] shadow-sm hover:brightness-95"
            >
              Go to Dashboard
            </Link>
            <Link
              to="/"
              className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-5 py-2.5 text-xs font-semibold text-[var(--cwk-ink)] hover:border-[var(--cwk-border-strong)]"
            >
              Landing Page
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};
