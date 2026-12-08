import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatPill } from '@/components/ui/StatPill';
import type { CertificateRecord } from '@/lib/dataRepo';
import { sfx } from '@/lib/sfx';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useUiStore } from '@/store/useUiStore';
import { SCIPY_BOSS_QUIZ } from '@/tracks/scipy/bossQuiz';

const EXAM_DURATION_SEC = 20 * 60;

export const BossQuizView: React.FC = () => {
  const profile = useAuthStore((s) => s.profile);
  const { quizBestPct, quizAttempts, certificates, recordQuizAttempt } = useProgressStore();
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);

  const [phase, setPhase] = useState<'preflight' | 'active' | 'results'>('preflight');
  const [mode, setMode] = useState<'untimed' | 'timed'>('untimed');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [startedAtMs, setStartedAtMs] = useState<number>(0);
  const [remainingSec, setRemainingSec] = useState<number>(EXAM_DURATION_SEC);
  const [submitting, setSubmitting] = useState(false);

  const [lastResult, setLastResult] = useState<{
    score: number;
    total: number;
    pct: number;
    passed: boolean;
    xpAwarded: number;
    certificate: CertificateRecord | null;
  } | null>(null);

  useEffect(() => {
    if (phase !== 'active' || mode !== 'timed') return;
    const interval = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, mode]);

  const handleSubmitExam = async () => {
    if (submitting) return;
    setSubmitting(true);

    let score = 0;
    for (const q of SCIPY_BOSS_QUIZ) {
      if (answers[q.id] === q.correctOptionIndex) {
        score++;
      }
    }

    const total = SCIPY_BOSS_QUIZ.length;
    const durationSec = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));

    let pct = Math.round((score / total) * 100);
    let passed = pct >= 80;
    let xpAwarded = 0;
    let mintedCert: CertificateRecord | null =
      certificates.find((c) => c.trackId === 'scipy') ?? null;

    if (profile?.id) {
      const res = await recordQuizAttempt(profile.id, {
        trackId: 'scipy',
        mode,
        score,
        totalQuestions: total,
        durationSec,
      });
      pct = res.pct;
      passed = res.passed;
      xpAwarded = res.xpAwarded;
      mintedCert =
        res.certificateMinted ??
        useProgressStore.getState().certificates.find((c) => c.trackId === 'scipy') ??
        null;
    }

    if (passed) {
      sfx.streak(sfxEnabled);
    } else {
      sfx.error(sfxEnabled);
    }

    setLastResult({
      score,
      total,
      pct,
      passed,
      xpAwarded,
      certificate: mintedCert,
    });
    setPhase('results');
    setSubmitting(false);
  };

  useEffect(() => {
    if (phase === 'active' && mode === 'timed' && remainingSec === 0 && !submitting) {
      void handleSubmitExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSec, phase, mode]);

  const startQuiz = (selectedMode: 'untimed' | 'timed') => {
    setMode(selectedMode);
    setCurrentIdx(0);
    setAnswers({});
    setRemainingSec(EXAM_DURATION_SEC);
    setStartedAtMs(Date.now());
    setLastResult(null);
    setPhase('active');
  };

  const existingCert = certificates.find((c) => c.trackId === 'scipy') ?? null;
  const answeredCount = Object.keys(answers).length;
  const activeQ = SCIPY_BOSS_QUIZ[currentIdx];

  const chapterBreakdown = useMemo(() => {
    const groups = new Map<string, { label: string; correct: number; total: number }>();
    for (const q of SCIPY_BOSS_QUIZ) {
      const cur = groups.get(q.chapterId) ?? { label: q.chapterLabel, correct: 0, total: 0 };
      cur.total += 1;
      if (answers[q.id] === q.correctOptionIndex) cur.correct += 1;
      groups.set(q.chapterId, cur);
    }
    return Array.from(groups.values());
  }, [answers]);

  if (phase === 'preflight') {
    return (
      <div className="mx-auto flex w-full max-w-[820px] flex-col gap-6 py-2">
        <div className="rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatPill type="live" label="25 Questions • All 10 Chapters" />
            {quizBestPct !== null && (
              <span className="font-mono text-xs text-[var(--cwk-pink-ink)]">
                Personal Best: {quizBestPct}%
              </span>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight">
            SciPy Final Boss Assessment
          </h1>
          <p className="mt-2 text-sm leading-[22px] text-[var(--cwk-muted)]">
            Covers all 10 SciPy modules from submodule architecture and constants through BFGS
            optimization, sparse CSR internals, csgraph shortest paths, spatial KDTree geometry,
            MATLAB round-trips, cubic splines, and Welch&apos;s significance tests.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[12px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] p-4">
              <div className="font-mono text-xs text-[var(--cwk-muted)]">Pass Threshold</div>
              <div className="mt-1 font-display text-xl font-bold">80% (20 / 25)</div>
              <div className="mt-0.5 text-xs text-[var(--cwk-subtle)]">
                Mints Verified Diploma + 200 XP
              </div>
            </div>
            <div className="rounded-[12px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] p-4">
              <div className="font-mono text-xs text-[var(--cwk-muted)]">Mastery Medal</div>
              <div className="mt-1 font-display text-xl font-bold">90% (23 / 25)</div>
              <div className="mt-0.5 text-xs text-[var(--cwk-subtle)]">
                Unlocks Boss Slayer medal
              </div>
            </div>
            <div className="rounded-[12px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] p-4">
              <div className="font-mono text-xs text-[var(--cwk-muted)]">Attempts Logged</div>
              <div className="mt-1 font-display text-xl font-bold">{quizAttempts.length}</div>
              <div className="mt-0.5 text-xs text-[var(--cwk-subtle)]">
                {existingCert ? `Code: ${existingCert.verificationCode}` : 'No diploma minted yet'}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => startQuiz('untimed')}
              className="cursor-pointer rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-6 py-3 text-[13px] font-semibold text-[var(--cwk-ink)] transition-colors hover:border-[var(--cwk-border-strong)]"
            >
              Start Practice Mode (Untimed) →
            </button>
            <button
              type="button"
              onClick={() => startQuiz('timed')}
              className="cursor-pointer rounded-full bg-[var(--cwk-accent)] px-6 py-3 text-[13px] font-semibold text-[var(--cwk-on-accent)] shadow-sm transition-all hover:brightness-95"
            >
              Start Exam Mode (20:00 Timer) →
            </button>
            {existingCert && (
              <Link
                to={`/verify/${existingCert.verificationCode}`}
                className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-5 py-3 text-[13px] font-semibold text-[var(--cwk-ink)] hover:border-[var(--cwk-border-strong)]"
              >
                View Earned Diploma
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'results' && lastResult) {
    return (
      <div className="mx-auto flex w-full max-w-[900px] flex-col gap-6 py-2">
        <section className="cwk-art-peach rounded-[22px] border border-[var(--cwk-border)] p-6 text-[var(--cwk-ink)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <StatPill
                type={lastResult.passed ? 'live' : 'planned'}
                label={lastResult.passed ? 'Assessment Passed' : 'Below 80% Pass Threshold'}
              />
              <h1 className="font-display text-3xl font-bold">
                Score: {lastResult.score} / {lastResult.total} ({lastResult.pct}%)
              </h1>
              <p className="text-sm text-[var(--cwk-ink)]/80">
                {lastResult.passed
                  ? `You passed the SciPy Track Final Assessment${lastResult.xpAwarded > 0 ? ` and earned +${lastResult.xpAwarded} XP` : ''}.`
                  : 'Review the missed explanations below and retake whenever ready.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {lastResult.certificate && (
                <Link
                  to={`/verify/${lastResult.certificate.verificationCode}`}
                  className="rounded-full bg-[var(--cwk-accent)] px-5 py-2.5 text-xs font-semibold text-[var(--cwk-on-accent)] shadow-sm hover:brightness-95"
                >
                  Open Verified Diploma ({lastResult.certificate.verificationCode}) →
                </Link>
              )}
              <button
                type="button"
                onClick={() => setPhase('preflight')}
                className="cursor-pointer rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-5 py-2.5 text-xs font-semibold text-[var(--cwk-ink)]"
              >
                Retake Assessment
              </button>
            </div>
          </div>
        </section>

        {/* Chapter Breakdown */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {chapterBreakdown.map((grp) => (
            <div
              key={grp.label}
              className="rounded-[12px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-3.5"
            >
              <div className="font-mono text-[11px] text-[var(--cwk-muted)]">{grp.label}</div>
              <div className="mt-1 font-display text-lg font-bold">
                {grp.correct} / {grp.total}
              </div>
            </div>
          ))}
        </section>

        {/* Question-by-Question Review */}
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold">Answer Review</h2>
          {SCIPY_BOSS_QUIZ.map((q, idx) => {
            const chosen = answers[q.id];
            const ok = chosen === q.correctOptionIndex;
            return (
              <div
                key={q.id}
                className="rounded-[12px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-[var(--cwk-muted)]">
                    Q{idx + 1} &bull; {q.chapterLabel}
                  </span>
                  <span className={ok ? 'text-[#059669]' : 'text-[#E11D48]'}>
                    {ok ? 'Correct' : 'Missed'}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[var(--cwk-ink)]">{q.prompt}</p>
                {!ok && (
                  <p className="mt-1 text-xs text-[#E11D48]">
                    Your answer: {chosen !== undefined ? q.options[chosen] : 'Unanswered'}
                  </p>
                )}
                <p className="mt-1 text-xs text-[#059669]">
                  Correct: {q.options[q.correctOptionIndex]}
                </p>
                <p className="mt-1.5 text-xs text-[var(--cwk-muted)]">{q.explanation}</p>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;

  return (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-5 py-2">
      {/* Exam Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-5 py-3.5">
        <div className="font-mono text-xs text-[var(--cwk-muted)]">
          Question {currentIdx + 1} / {SCIPY_BOSS_QUIZ.length} &nbsp;&bull;&nbsp; {answeredCount}{' '}
          answered
        </div>

        <div className="flex items-center gap-3">
          {mode === 'timed' && (
            <span className="rounded-full border border-[#614716] bg-[#261D0F] px-3 py-1 font-mono text-xs text-[#FEF3C7]">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
          )}
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleSubmitExam()}
            className="cursor-pointer rounded-full bg-[var(--cwk-accent)] px-4 py-1.5 text-xs font-semibold text-[var(--cwk-on-accent)] shadow-sm hover:brightness-95"
          >
            Submit Assessment ({answeredCount}/25)
          </button>
        </div>
      </div>

      {/* Question Navigator Pills */}
      <div className="flex flex-wrap gap-1.5">
        {SCIPY_BOSS_QUIZ.map((q, idx) => {
          const isCur = idx === currentIdx;
          const isAnswered = answers[q.id] !== undefined;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`h-8 w-8 cursor-pointer rounded-full border font-mono text-xs font-semibold transition-colors ${
                isCur
                  ? 'border-[var(--cwk-accent)] bg-[var(--cwk-accent)] text-[var(--cwk-on-accent)]'
                  : isAnswered
                    ? 'border-[var(--cwk-ink)] bg-[var(--cwk-ink)] text-[var(--cwk-bg)]'
                    : 'border-[var(--cwk-border)] bg-[var(--cwk-surface)] text-[var(--cwk-muted)]'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Active Question Card */}
      <div className="flex flex-col gap-5 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 sm:p-8">
        <span className="font-mono text-xs text-[var(--cwk-pink-ink)]">{activeQ.chapterLabel}</span>
        <h2 className="font-display text-xl font-bold leading-snug text-[var(--cwk-ink)] sm:text-2xl">
          {activeQ.prompt}
        </h2>

        {activeQ.codeSnippet && (
          <pre className="overflow-x-auto rounded-[10px] border border-[#22202B] bg-[#0B0A0F] p-4 font-mono text-xs leading-5 text-[#E6E2EA]">
            {activeQ.codeSnippet}
          </pre>
        )}

        <div className="flex flex-col gap-2.5">
          {activeQ.options.map((opt, idx) => {
            const selected = answers[activeQ.id] === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [activeQ.id]: idx }))}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left text-[13px] transition-colors ${
                  selected
                    ? 'border-[var(--cwk-accent)] bg-[var(--cwk-accent-soft)] font-semibold text-[var(--cwk-ink)]'
                    : 'border-[var(--cwk-border)] bg-[var(--cwk-elevated)] text-[var(--cwk-ink)] hover:border-[var(--cwk-border-strong)]'
                }`}
              >
                <span className="font-mono text-xs font-bold text-[var(--cwk-pink-ink)]">
                  {String.fromCharCode(65 + idx)}.
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="cursor-pointer rounded-[8px] border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] px-4 py-2 text-xs font-semibold text-[var(--cwk-ink)] disabled:opacity-40"
          >
            ← Previous
          </button>

          {currentIdx < SCIPY_BOSS_QUIZ.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.min(SCIPY_BOSS_QUIZ.length - 1, i + 1))}
              className="cursor-pointer rounded-full bg-[var(--cwk-ink)] px-5 py-2 text-xs font-semibold text-[var(--cwk-bg)]"
            >
              Next Question →
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSubmitExam()}
              className="cursor-pointer rounded-full bg-[var(--cwk-accent)] px-5 py-2 text-xs font-semibold text-[var(--cwk-on-accent)] shadow-sm"
            >
              Finish &amp; Grade Assessment →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
