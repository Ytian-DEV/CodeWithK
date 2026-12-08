import React, { useState } from 'react';
import type { ChallengeSpec } from '@/engine/types';
import { sfx } from '@/lib/sfx';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useUiStore } from '@/store/useUiStore';
import { PyodideEditorPane } from './PyodideEditorPane';

interface ChallengeCardProps {
  trackId: string;
  chapterId: string;
  chapterTitle: string;
  challenge: ChallengeSpec;
  onAttemptCompleted?: (passed: boolean) => void;
}

const HINT_TIERS = ['1. Nudge', '2. Concept Clue', '3. Guided Solution'] as const;

export const ChallengeCard: React.FC<ChallengeCardProps> = ({
  trackId,
  chapterId,
  chapterTitle,
  challenge,
  onAttemptCompleted,
}) => {
  const profile = useAuthStore((s) => s.profile);
  const completedIds = useProgressStore((s) => s.completedChallengeIds);
  const recordChallengeAttempt = useProgressStore((s) => s.recordChallengeAttempt);
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);

  const alreadySolved = completedIds.includes(challenge.id);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [activeHintTier, setActiveHintTier] = useState<number | null>(null);
  const [maxHintsUsed, setMaxHintsUsed] = useState(0);
  const [feedback, setFeedback] = useState<{
    passed: boolean;
    xpAwarded: number;
    message: string;
  } | null>(null);

  const handleOpenHint = (idx: number) => {
    setActiveHintTier((prev) => (prev === idx ? null : idx));
    setMaxHintsUsed((prev) => Math.max(prev, idx + 1));
  };

  const handleSubmitMcq = async () => {
    if (selectedIdx === null) return;
    const passed = selectedIdx === challenge.correctOptionIndex;

    let xpAwarded = 0;
    if (profile?.id) {
      const res = await recordChallengeAttempt(profile.id, {
        trackId,
        chapterId,
        chapterTitle,
        challengeId: challenge.id,
        title: challenge.prompt,
        passed,
        xpReward: challenge.xpReward,
        hintsUsed: maxHintsUsed,
      });
      xpAwarded = res.xpAwarded;
    }

    if (passed) {
      sfx.success(sfxEnabled);
    } else {
      sfx.error(sfxEnabled);
    }

    setFeedback({
      passed,
      xpAwarded,
      message: passed
        ? challenge.explanation
        : 'Not quite — review the hint drawer or try another option. Missed items are queued in your Mistakes Vault.',
    });
    onAttemptCompleted?.(passed);
  };

  const handleCodeVerification = async (passed: boolean) => {
    let xpAwarded = 0;
    if (profile?.id) {
      const res = await recordChallengeAttempt(profile.id, {
        trackId,
        chapterId,
        chapterTitle,
        challengeId: challenge.id,
        title: challenge.prompt,
        passed,
        xpReward: challenge.xpReward,
        hintsUsed: maxHintsUsed,
      });
      xpAwarded = res.xpAwarded;
    }

    setFeedback({
      passed,
      xpAwarded,
      message: passed
        ? challenge.explanation
        : 'Assertion failed — check your output variable and retry.',
    });
    onAttemptCompleted?.(passed);
  };

  return (
    <section className="flex flex-col gap-4 rounded-[14px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--cwk-pink-ink)]">
          {challenge.eyebrow}
        </span>
        <span
          className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
            alreadySolved
              ? 'border-[#1F5C46] bg-[#0E261E] text-[#D1FAE5]'
              : 'border-[var(--cwk-border)] bg-[var(--cwk-elevated)] text-[var(--cwk-muted)]'
          }`}
        >
          {alreadySolved ? 'Solved' : `+${challenge.xpReward} XP`}
        </span>
      </div>

      <h3 className="font-display text-lg font-bold leading-snug text-[var(--cwk-ink)]">
        {challenge.prompt}
      </h3>

      {challenge.codeSnippet && (
        <pre className="overflow-x-auto rounded-[10px] border border-[#22202B] bg-[#0B0A0F] p-3.5 font-mono text-xs leading-5 text-[#E6E2EA]">
          {challenge.codeSnippet}
        </pre>
      )}

      {challenge.kind === 'mcq' && challenge.options && (
        <div className="flex flex-col gap-2">
          {challenge.options.map((opt, idx) => {
            const selected = selectedIdx === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setFeedback(null);
                }}
                className={`flex cursor-pointer items-start gap-3 rounded-[10px] border px-4 py-3 text-left text-[13px] leading-5 transition-colors ${
                  selected
                    ? 'border-[var(--cwk-pink)] bg-[var(--cwk-pink-soft)] font-semibold text-[var(--cwk-ink)]'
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
      )}

      {challenge.kind === 'code' && challenge.starterCode && (
        <PyodideEditorPane
          initialCode={challenge.starterCode}
          verifyCode={challenge.verifyCode}
          onVerificationResult={(passed) => void handleCodeVerification(passed)}
          heightClass="min-h-[160px]"
        />
      )}

      {/* 3-Tier Segmented Hint Drawer */}
      <div className="rounded-[10px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] p-3">
        <div className="flex flex-wrap gap-1.5">
          {HINT_TIERS.map((label, idx) => {
            const open = activeHintTier === idx;
            return (
              <button
                key={label}
                type="button"
                onClick={() => handleOpenHint(idx)}
                className={`cursor-pointer rounded-[6px] px-2.5 py-1 text-xs font-semibold transition-colors ${
                  open
                    ? 'bg-[var(--cwk-ink)] text-[var(--cwk-bg)]'
                    : 'text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
        {activeHintTier !== null && (
          <p className="mt-2.5 text-xs leading-relaxed text-[var(--cwk-muted)]">
            {challenge.hints[activeHintTier]}
          </p>
        )}
      </div>

      {challenge.kind === 'mcq' && (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={selectedIdx === null}
            onClick={() => void handleSubmitMcq()}
            className="cursor-pointer rounded-full bg-[var(--cwk-accent)] px-5 py-2 text-[13px] font-semibold text-[var(--cwk-on-accent)] shadow-sm transition-all hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Check Answer
          </button>
          <span className="font-mono text-xs text-[var(--cwk-subtle)]">
            Mistakes queue automatically
          </span>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-[10px] border px-4 py-3 text-xs leading-relaxed ${
            feedback.passed
              ? 'border-[#1F5C46] bg-[#0E261E] text-[#D1FAE5]'
              : 'border-[#6E3021] bg-[#2B1712] text-[#FFEDD5]'
          }`}
        >
          <div className="font-semibold">
            {feedback.passed
              ? feedback.xpAwarded > 0
                ? `Correct (+${feedback.xpAwarded} XP)`
                : 'Correct'
              : 'Needs review'}
          </div>
          <p className="mt-1 opacity-90">{feedback.message}</p>
        </div>
      )}
    </section>
  );
};
