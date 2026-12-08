import React from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/ui/LogoMark';
import { usePageMeta } from '@/lib/usePageMeta';

export const NotFoundPage: React.FC = () => {
  usePageMeta('404 Page Not Found — CodeWithK');

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#111015]">
      <header className="w-full px-6 py-4 sm:px-10">
        <Link to="/" className="inline-flex items-center">
          <LogoMark variant="dark" showWordmark size="md" />
        </Link>
      </header>

      <main className="mx-2 mb-2 flex flex-1 items-center justify-center rounded-[20px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] p-6 text-[var(--cwk-ink)] sm:mx-3 sm:mb-3">
        <div className="w-full max-w-md space-y-5 text-center">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--cwk-pink-ink)]">
            Error 404
          </p>
          <h1 className="font-display text-3xl font-bold">Route not found</h1>
          <p className="text-sm text-[var(--cwk-muted)]">
            That page or learning track does not exist yet. Head back to the Course Hub or home
            stage.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/hub"
              className="rounded-full bg-[var(--cwk-pink)] px-5 py-2.5 text-xs font-semibold text-[var(--cwk-on-pink)] hover:opacity-90"
            >
              Go to Course Hub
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
