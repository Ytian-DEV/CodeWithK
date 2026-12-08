import React from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/ui/LogoMark';
import { usePageMeta } from '@/lib/usePageMeta';

export const NotFoundPage: React.FC = () => {
  usePageMeta('404 Page Not Found — CodeWithK');

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09080C] p-4">
      <div className="w-full max-w-lg rounded-[24px] border border-[#22202B] bg-[#111015] p-3">
        <div className="space-y-5 rounded-[20px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] p-8 text-[var(--cwk-ink)]">
          <LogoMark variant="dark" showWordmark size="sm" />
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--cwk-pink-ink)]">
              Error 404
            </p>
            <h1 className="font-display text-3xl font-bold">Route not found</h1>
            <p className="text-sm text-[var(--cwk-muted)]">
              That page or learning track does not exist yet. Head back to the Course Hub or home
              stage.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/hub"
              className="rounded-full bg-[var(--cwk-pink)] px-5 py-2 text-xs font-semibold text-[var(--cwk-on-pink)] hover:opacity-90"
            >
              Go to Course Hub
            </Link>
            <Link
              to="/"
              className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-5 py-2 text-xs font-semibold text-[var(--cwk-ink)] hover:border-[var(--cwk-border-strong)]"
            >
              Landing Page
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
