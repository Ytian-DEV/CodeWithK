import React from 'react';
import { Link } from 'react-router-dom';
import { StatPill } from '@/components/ui/StatPill';
import { SCIPY_CHAPTERS } from '@/engine/trackRegistry';
import type { StudyPaceMode } from '@/lib/dataRepo';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';

const PACE_LIST: { id: StudyPaceMode; label: string; totalDays: number; desc: string }[] = [
  { id: '1w', label: '1-Week Cram Sprint', totalDays: 7, desc: '2 modules/day + timed Boss Exam on Day 7' },
  { id: '2w', label: '2-Week Exam Sprint', totalDays: 14, desc: 'Steady chapter cadence with review checkpoints' },
  { id: '4w', label: '4-Week Deep Study', totalDays: 28, desc: 'Extended coding lab experimentation pace' },
];

const PLAN_ITEMS = [
  { day: 1, title: 'Ch. 01 SciPy Intro & Ecosystem', to: '/tracks/scipy/lesson/scipy-01' },
  { day: 2, title: 'Ch. 02 Getting Started & Submodule Imports', to: '/tracks/scipy/lesson/scipy-02' },
  { day: 3, title: 'Ch. 03 Constants & SI Conversions', to: '/tracks/scipy/lesson/scipy-03' },
  { day: 4, title: 'Ch. 04 Optimizers (Root & BFGS Minima)', to: '/tracks/scipy/lesson/scipy-04' },
  { day: 5, title: 'Ch. 05 Sparse CSR & CSC Storage', to: '/tracks/scipy/lesson/scipy-05' },
  { day: 6, title: 'Ch. 06 Graph Algorithms & Dijkstra', to: '/tracks/scipy/lesson/scipy-06' },
  { day: 7, title: 'Ch. 07 Spatial Geometry & KDTree', to: '/tracks/scipy/lesson/scipy-07' },
  { day: 8, title: 'Ch. 08 MATLAB .mat Array Round-Trip', to: '/tracks/scipy/lesson/scipy-08' },
  { day: 9, title: 'Ch. 09 Interpolation & Cubic Splines', to: '/tracks/scipy/lesson/scipy-09' },
  { day: 10, title: 'Ch. 10 Significance Tests & p-Values', to: '/tracks/scipy/lesson/scipy-10' },
  { day: 11, title: 'Ch. 11 SciPy User Guide (Special, Integrate, LinAlg & FFT)', to: '/tracks/scipy/lesson/scipy-11' },
  { day: 12, title: 'Final Mastery Practice (Trace, Fill-Blank & Coding)', to: '/tracks/scipy/practice' },
  { day: 13, title: 'Mistakes Vault Cleanup & Timed Boss Quiz (25Q)', to: '/tracks/scipy/quiz' },
];

export const StudyPlanCertView: React.FC = () => {
  const profile = useAuthStore((s) => s.profile);
  const {
    studyPlan,
    lessonProgress,
    quizBestPct,
    certificates,
    saveStudyPlan,
    toggleStudyDay,
  } = useProgressStore();

  const completedChapters = lessonProgress.filter((l) => l.completed).length;
  const cert = certificates.find((c) => c.trackId === 'scipy') ?? null;

  const handlePaceSelect = async (paceMode: StudyPaceMode) => {
    if (!profile?.id) return;
    await saveStudyPlan(profile.id, {
      ...studyPlan,
      trackId: 'scipy',
      paceMode,
    });
  };

  const handleToggleDay = async (day: number) => {
    if (!profile?.id) return;
    await toggleStudyDay(profile.id, 'scipy', day);
  };

  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-6 py-2">
      <div className="border-b border-[var(--cwk-border)] pb-4">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--cwk-ink)]">
          Study Plan &amp; Track Certificate
        </h1>
        <p className="mt-1 text-sm text-[var(--cwk-muted)]">
          Track your daily checklist and earn an authentic verification code by scoring 80%+ on the
          25-question Boss Assessment.
        </p>
      </div>

      {/* Real Certificate Status Card */}
      <section className="cwk-art-peach rounded-[22px] border border-[var(--cwk-border)] p-6 text-[var(--cwk-ink)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <StatPill
              type={cert ? 'live' : 'planned'}
              label={cert ? 'Certificate Issued' : 'Not Minted Yet'}
            />
            <h2 className="font-display text-xl font-bold">
              {cert ? `Diploma Ready • ${cert.verificationCode}` : 'Earn Your SciPy Diploma'}
            </h2>
            <p className="text-xs text-[var(--cwk-ink)]/80">
              Chapters completed:{' '}
              <strong className="text-[var(--cwk-ink)]">
                {completedChapters} / {SCIPY_CHAPTERS.length}
              </strong>
              {'  •  '}
              Best Boss Quiz:{' '}
              <strong className="text-[var(--cwk-ink)]">
                {quizBestPct !== null ? `${quizBestPct}%` : 'Not attempted yet'}
              </strong>
            </p>
          </div>

          {cert ? (
            <Link
              to={`/verify/${cert.verificationCode}`}
              className="rounded-full bg-[var(--cwk-accent)] px-5 py-2.5 text-xs font-semibold text-[var(--cwk-on-accent)] shadow-sm hover:brightness-95"
            >
              Verify &amp; Print Diploma →
            </Link>
          ) : (
            <Link
              to="/tracks/scipy/quiz"
              className="rounded-full bg-[var(--cwk-accent)] px-5 py-2.5 text-xs font-semibold text-[var(--cwk-on-accent)] shadow-sm hover:brightness-95"
            >
              Take 25Q Boss Quiz (Need 80%) →
            </Link>
          )}
        </div>
      </section>

      {/* Pace Selector */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[var(--cwk-ink)]">Select Study Pace</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {PACE_LIST.map((pace) => {
            const active = studyPlan.paceMode === pace.id;
            return (
              <button
                key={pace.id}
                type="button"
                onClick={() => void handlePaceSelect(pace.id)}
                className={`cursor-pointer rounded-[18px] border p-4 text-left transition-colors ${
                  active
                    ? 'border-[var(--cwk-accent)] bg-[var(--cwk-accent-soft)]'
                    : 'border-[var(--cwk-border)] bg-[var(--cwk-surface)] hover:border-[var(--cwk-border-strong)]'
                }`}
              >
                <div className="font-display text-base font-bold text-[var(--cwk-ink)]">
                  {pace.label}
                </div>
                <p className="mt-1 text-xs text-[var(--cwk-muted)]">{pace.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Study Checklist */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[var(--cwk-ink)]">
            Track Checklist ({studyPlan.completedDays.length} / {PLAN_ITEMS.length} checked)
          </h2>
        </div>

        <div className="divide-y divide-[var(--cwk-border)] rounded-[14px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)]">
          {PLAN_ITEMS.map((item) => {
            const checked = studyPlan.completedDays.includes(item.day);
            return (
              <div
                key={item.day}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
              >
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => void handleToggleDay(item.day)}
                    className="h-4 w-4 accent-[var(--cwk-accent)]"
                  />
                  <span
                    className={`text-sm font-medium ${
                      checked
                        ? 'text-[var(--cwk-muted)] line-through'
                        : 'text-[var(--cwk-ink)]'
                    }`}
                  >
                    {item.title}
                  </span>
                </label>

                <Link
                  to={item.to}
                  className="font-mono text-xs text-[var(--cwk-pink-ink)] hover:underline"
                >
                  Open →
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
