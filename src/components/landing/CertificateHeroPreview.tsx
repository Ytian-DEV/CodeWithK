import React from 'react';
import { LogoMark } from '@/components/ui/LogoMark';
import { SCIPY_CHAPTERS } from '@/engine/trackRegistry';

export const CertificateHeroPreview: React.FC = () => {
  return (
    <div className="cwk-refracted-glass relative flex flex-col gap-4 overflow-hidden rounded-[28px] p-5 text-[var(--cwk-ink)] sm:p-6">
      {/* Actual CodeWithK SciPy Diploma */}
      <div className="relative z-10 overflow-hidden rounded-[20px] border border-[#EDE0E5] bg-white text-[#1D1619] shadow-md">
        {/* Guilloché Rosette Watermark */}
        <svg
          viewBox="0 0 320 320"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -right-8 h-56 w-56 text-[#1D1619] opacity-[0.06]"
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
          <div className="flex flex-col border-b border-[#EFE2E7] bg-[#FBF0F4] sm:col-span-4 sm:border-b-0 sm:border-r">
            <div className="relative mx-auto flex w-24 flex-col items-center bg-[#1D1619] pb-6 pt-4 [clip-path:polygon(0_0,100%_0,100%_100%,50%_86%,0_100%)]">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#1D1619] bg-white p-1.5 ring-2 ring-[#D9677F]">
                <LogoMark variant="light" size="sm" />
              </div>
            </div>

            <div className="bg-[#2A1F26] px-3 py-1.5 text-center font-mono text-[10px] font-semibold tracking-wider text-[#FDF9FA]">
              {SCIPY_CHAPTERS.length} Modules &bull; SciPy
            </div>

            <ul className="space-y-1 px-3.5 py-3 text-[10px] leading-snug text-[#1D1619]">
              {SCIPY_CHAPTERS.map((ch) => (
                <li key={ch.id} className="flex items-start gap-1.5 font-medium">
                  <span className="font-mono text-[9px] text-[#B53D5E]">
                    {String(ch.order).padStart(2, '0')}.
                  </span>
                  <span className="truncate">{ch.title}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Main Diploma Body */}
          <div className="relative flex flex-col justify-between gap-4 p-5 sm:col-span-8 sm:p-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#EFE2E7] bg-white px-3 py-1.5">
                <LogoMark variant="light" showWordmark size="sm" />
              </div>
            </div>

            <div className="space-y-1.5 py-1">
              <div className="font-display text-2xl font-bold tracking-tight text-[#1D1619]">
                Your Name
              </div>
              <p className="text-[11px] text-[#695B61]">
                has successfully completed the interactive, hands-on Track Certificate
              </p>
              <div className="pt-0.5 font-display text-lg font-bold text-[#1D1619] sm:text-xl">
                SciPy — Scientific Python Lab
              </div>
              <p className="pt-1 text-[11px] leading-relaxed text-[#695B61]">
                Completed eleven interactive lab modules, built intuition through live mathematical
                visualizers, and executed real Python and SciPy programs in-browser.
              </p>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-2 border-t border-[#EFE2E7] pt-3">
              <div>
                <div className="font-display text-xs font-bold text-[#1D1619]">
                  CodeWithK Studio
                </div>
                <div className="text-[10px] text-[#695B61]">Curriculum &amp; Lab Engineering</div>
              </div>
              <span className="font-mono text-[10px] font-medium text-[#B53D5E]">
                Minted at ≥80% on 25Q Boss Exam
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
