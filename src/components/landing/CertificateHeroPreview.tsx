import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { LogoMark } from '@/components/ui/LogoMark';
import { StatPill } from '@/components/ui/StatPill';
import { SCIPY_CHAPTERS, TRACK_REGISTRY } from '@/engine/trackRegistry';

interface CertificateHeroPreviewProps {
  recipientName: string;
  onChangeRecipientName: (next: string) => void;
}

const PREVIEW_TRACK_IDS = [
  { id: 'scipy', label: 'SciPy' },
  { id: 'python-core', label: 'Python' },
  { id: 'numpy', label: 'NumPy' },
] as const;

type PreviewTrackId = (typeof PREVIEW_TRACK_IDS)[number]['id'];

export const CertificateHeroPreview: React.FC<CertificateHeroPreviewProps> = ({
  recipientName,
  onChangeRecipientName,
}) => {
  const [selectedTrackId, setSelectedTrackId] = useState<PreviewTrackId>('scipy');

  const track = useMemo(
    () => TRACK_REGISTRY.find((t) => t.id === selectedTrackId) ?? TRACK_REGISTRY[0],
    [selectedTrackId],
  );

  const isLive = track.status === 'live';
  const hasTypedName = recipientName.trim().length > 0;
  const displayedName = recipientName.trim() || 'Your Name Here';

  return (
    <div className="cwk-card-elevated relative flex flex-col gap-4 overflow-hidden rounded-[28px] p-5 text-[var(--cwk-ink)] sm:p-6">
      <div
        aria-hidden="true"
        className="cwk-art-peach pointer-events-none absolute -right-16 -top-16 h-40 w-56 rounded-full opacity-45 blur-2xl"
      />

      {/* Block 1: Header */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2.5 text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)]">
          <span className="cwk-sense-orb h-3 w-3 shrink-0 rounded-full" aria-hidden="true" />
          <span>Verifiable Track Diploma</span>
        </span>
        <Link
          to="/verify"
          className="inline-flex items-center gap-1 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--cwk-muted)] transition-colors hover:border-[var(--cwk-accent)]/40 hover:text-[var(--cwk-ink)]"
        >
          <span>Verify a Code</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--cwk-accent)]" />
        </Link>
      </div>

      {/* Block 2: Crisp White Editorial Diploma Preview */}
      <div className="relative z-10 overflow-hidden rounded-[20px] border border-[#E6E0D8] bg-white text-[#1C1917] shadow-md">
        {/* Guilloché Rosette Watermark */}
        <svg
          viewBox="0 0 320 320"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -right-8 h-56 w-56 text-[#1C1917] opacity-[0.06]"
        >
          {Array.from({ length: 10 }).map((_, idx) => (
            <circle
              key={idx}
              cx="160"
              cy="160"
              r={32 + idx * 10}
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray={idx % 2 === 0 ? '4 3' : undefined}
            />
          ))}
          {Array.from({ length: 18 }).map((_, idx) => (
            <ellipse
              key={`e-${idx}`}
              cx="160"
              cy="160"
              rx="140"
              ry="44"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
              transform={`rotate(${idx * 10} 160 160)`}
            />
          ))}
        </svg>

        <div className="grid sm:grid-cols-12">
          {/* Left Ribbon Sidebar */}
          <div className="flex flex-col border-b border-[#EAE2DA] bg-[#FAF3EE] sm:col-span-4 sm:border-b-0 sm:border-r">
            <div className="relative mx-auto flex w-24 flex-col items-center bg-[#1C1917] pb-6 pt-4 [clip-path:polygon(0_0,100%_0,100%_100%,50%_86%,0_100%)]">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#1C1917] bg-white p-1.5 ring-2 ring-[#E86A33]">
                <LogoMark variant="light" size="sm" />
              </div>
            </div>

            <div className="bg-[#2A2523] px-3 py-1.5 text-center font-mono text-[10px] font-semibold tracking-wider text-[#FAF8F5]">
              {track.moduleCount} Modules &bull; {track.shortTitle}
            </div>

            {track.id === 'scipy' ? (
              <ul className="space-y-1.5 px-3.5 py-3 text-[10px] leading-snug text-[#1C1917]">
                {SCIPY_CHAPTERS.slice(0, 5).map((ch) => (
                  <li key={ch.id} className="flex items-start gap-1.5 font-medium">
                    <span className="font-mono text-[9px] text-[#C24E1D]">
                      {String(ch.order).padStart(2, '0')}.
                    </span>
                    <span className="truncate">{ch.title}</span>
                  </li>
                ))}
                <li className="pt-0.5 font-mono text-[9px] text-[#968E86]">
                  + {SCIPY_CHAPTERS.length - 5} more chapters
                </li>
              </ul>
            ) : (
              <div className="flex flex-1 flex-col justify-between gap-2 px-3.5 py-3 text-[10px] leading-relaxed text-[#665F58]">
                <p>{track.tagline}</p>
                <p className="font-mono text-[9px] text-[#968E86]">
                  Status: Planned in modular engine
                </p>
              </div>
            )}
          </div>

          {/* Right Main Diploma Body */}
          <div className="relative flex flex-col justify-between gap-4 p-5 sm:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#EAE2DA] bg-white px-3 py-1.5">
                <LogoMark variant="light" showWordmark size="sm" />
              </div>
              <StatPill type={isLive ? 'live' : 'planned'} label={isLive ? 'Live' : 'Planned'} />
            </div>

            <div className="space-y-1.5 py-1">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#968E86]">
                Interactive Preview
              </p>
              <div
                className={`font-display text-xl font-bold tracking-tight sm:text-2xl ${
                  hasTypedName ? 'text-[#1C1917]' : 'text-[#968E86]'
                }`}
              >
                {displayedName}
              </div>
              <p className="text-[11px] text-[#665F58]">
                has completed the interactive, hands-on Track Certificate
              </p>
              <div className="pt-0.5 font-display text-base font-bold text-[#1C1917] sm:text-lg">
                {track.title}
              </div>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-2 border-t border-[#EAE2DA] pt-3">
              <div>
                <div className="font-display text-xs font-bold text-[#1C1917]">
                  CodeWithK Studio
                </div>
                <div className="text-[10px] text-[#665F58]">Curriculum &amp; Lab Engineering</div>
              </div>
              <span className="font-mono text-[10px] font-medium text-[#C24E1D]">
                Minted at ≥80% on 25Q Boss Exam
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Block 3: Bottom Interactive Sense Pill Controls */}
      <div className="relative z-10 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <input
          id="cert-preview-name"
          type="text"
          maxLength={36}
          value={recipientName}
          onChange={(e) => onChangeRecipientName(e.target.value)}
          placeholder="Type your name to preview…"
          aria-label="Preview recipient name on certificate"
          className="min-w-0 flex-1 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-4 py-2 text-xs text-[var(--cwk-ink)] placeholder:text-[var(--cwk-subtle)] focus:border-[var(--cwk-accent)] focus:bg-[var(--cwk-surface)] focus:outline-none"
        />

        <div
          role="group"
          aria-label="Select track for certificate preview"
          className="flex shrink-0 items-center gap-1 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-bg)] p-1"
        >
          {PREVIEW_TRACK_IDS.map((item) => {
            const active = selectedTrackId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedTrackId(item.id)}
                style={active ? { boxShadow: 'var(--cwk-pill-active-shadow)' } : undefined}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] transition-all ${
                  active
                    ? 'bg-[var(--cwk-pill-active-bg)] font-semibold text-[var(--cwk-pill-active-ink)]'
                    : 'font-medium text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
