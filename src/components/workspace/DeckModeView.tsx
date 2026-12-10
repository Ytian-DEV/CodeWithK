import React, { useEffect, useMemo, useState } from 'react';
import { checkTraceAnswer, evaluateFillBlanks } from '@/engine/challengeEvaluator';
import type { ChallengeSpec, LessonChapter } from '@/engine/types';
import { sfx } from '@/lib/sfx';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useUiStore } from '@/store/useUiStore';

interface DeckModeViewProps {
  chapter: LessonChapter;
  onSwitchToSplit?: () => void;
}

export const DeckModeView: React.FC<DeckModeViewProps> = ({ chapter, onSwitchToSplit }) => {
  const challenges: ChallengeSpec[] = useMemo(
    () =>
      chapter.blocks
        .filter((b): b is Extract<typeof b, { type: 'challenge' }> => b.type === 'challenge')
        .map((b) => b.challenge),
    [chapter],
  );

  const [cardIdx, setCardIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [traceInput, setTraceInput] = useState('');
  const [blankInputs, setBlankInputs] = useState<string[]>([]);
  const [blankResults, setBlankResults] = useState<boolean[] | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [resultMsg, setResultMsg] = useState<{ passed: boolean; text: string } | null>(null);

  const profile = useAuthStore((s) => s.profile);
  const recordChallengeAttempt = useProgressStore((s) => s.recordChallengeAttempt);
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);

  useEffect(() => {
    setCardIdx(0);
    setSelectedIdx(null);
    setTraceInput('');
    setBlankInputs([]);
    setBlankResults(null);
    setShowHint(false);
    setResultMsg(null);
  }, [chapter.id]);

  const active = challenges[cardIdx];

  useEffect(() => {
    setTraceInput('');
    setBlankInputs((active?.blanks ?? []).map(() => ''));
    setBlankResults(null);
  }, [active?.id, active?.blanks]);

  const goCard = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= challenges.length) return;
    setCardIdx(nextIdx);
    setSelectedIdx(null);
    setTraceInput('');
    setBlankInputs((challenges[nextIdx]?.blanks ?? []).map(() => ''));
    setBlankResults(null);
    setShowHint(false);
    setResultMsg(null);
  };

  const handleSubmit = async () => {
    if (!active) return;

    let passed = false;
    if (active.kind === 'mcq') {
      if (selectedIdx === null) return;
      passed = selectedIdx === active.correctOptionIndex;
    } else if (active.kind === 'trace') {
      if (!traceInput.trim() || !active.expectedOutputs) return;
      passed = checkTraceAnswer(traceInput, active.expectedOutputs);
    } else if (active.kind === 'fill-blank') {
      if (!active.blanks || active.blanks.length === 0) return;
      const evalRes = evaluateFillBlanks(blankInputs, active.blanks);
      passed = evalRes.allPassed;
      setBlankResults(evalRes.results);
    } else {
      return;
    }

    let xpAwarded = 0;
    if (profile?.id) {
      const res = await recordChallengeAttempt(profile.id, {
        trackId: chapter.trackId,
        chapterId: chapter.id,
        chapterTitle: `${String(chapter.order).padStart(2, '0')} ${chapter.title}`,
        challengeId: active.id,
        title: active.prompt,
        passed,
        xpReward: active.xpReward,
        hintsUsed: showHint ? 1 : 0,
      });
      xpAwarded = res.xpAwarded;
    }

    if (passed) {
      sfx.success(sfxEnabled);
    } else {
      sfx.error(sfxEnabled);
    }

    setResultMsg({
      passed,
      text: passed
        ? `${xpAwarded > 0 ? `+${xpAwarded} XP — ` : ''}${active.explanation}`
        : 'Not quite — inspect the hint (H) or queue review in Mistakes Vault.',
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goCard(cardIdx - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goCard(cardIdx + 1);
      } else if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setShowHint((prev) => !prev);
      } else if (active?.kind === 'mcq' && active.options && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < active.options.length) {
          setSelectedIdx(idx);
          setResultMsg(null);
        }
      } else if (e.key === 'Enter' && active?.kind === 'mcq' && selectedIdx !== null) {
        e.preventDefault();
        void handleSubmit();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardIdx, selectedIdx, active, challenges.length]);

  if (!active) return null;

  return (
    <div className="mx-auto flex w-full max-w-[740px] flex-col gap-6 py-4">
      {/* Segmented Card Progress Bars */}
      <div className="flex items-center justify-center gap-2">
        {challenges.map((ch, idx) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => goCard(idx)}
            aria-label={`Card ${idx + 1} of ${challenges.length}`}
            className={`h-1.5 w-10 cursor-pointer rounded-full transition-colors ${
              idx === cardIdx
                ? 'bg-[var(--cwk-accent)]'
                : idx < cardIdx
                  ? 'bg-[var(--cwk-subtle)]'
                  : 'bg-[var(--cwk-border-strong)]'
            }`}
          />
        ))}
      </div>

      {/* Main Card Surface */}
      <div className="flex flex-col gap-5 rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 sm:p-8">
        <div className="flex items-center justify-between gap-2 font-mono text-xs text-[var(--cwk-pink-ink)]">
          <span>
            {active.eyebrow} &nbsp;&bull;&nbsp; Card {cardIdx + 1} / {challenges.length}
          </span>
          <span>+{active.xpReward} XP</span>
        </div>

        <h2 className="font-display text-2xl font-bold leading-snug text-[var(--cwk-ink)]">
          {active.prompt}
        </h2>

        {active.codeSnippet && (
          <pre className="overflow-x-auto rounded-[10px] border border-[#22202B] bg-[#0B0A0F] p-4 font-mono text-xs leading-6 text-[#E6E2EA]">
            {active.codeSnippet}
          </pre>
        )}

        {active.kind === 'mcq' && active.options ? (
          <div className="flex flex-col gap-2.5">
            {active.options.map((opt, idx) => {
              const selected = selectedIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(idx);
                    setResultMsg(null);
                  }}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left text-[13px] transition-colors ${
                    selected
                      ? 'border-[var(--cwk-accent)] bg-[var(--cwk-accent-soft)] font-semibold text-[var(--cwk-ink)]'
                      : 'border-[var(--cwk-border)] bg-[var(--cwk-elevated)] text-[var(--cwk-ink)] hover:border-[var(--cwk-border-strong)]'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                      selected
                        ? 'bg-[var(--cwk-accent)] text-[var(--cwk-on-accent)]'
                        : 'border border-[var(--cwk-border-strong)] bg-[var(--cwk-bg)] text-[var(--cwk-muted)]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        ) : active.kind === 'trace' ? (
          <div className="space-y-2">
            <label
              htmlFor={`deck-trace-${active.id}`}
              className="block font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-muted)]"
            >
              Predict Printed STDOUT
            </label>
            <textarea
              id={`deck-trace-${active.id}`}
              rows={2}
              value={traceInput}
              spellCheck={false}
              onChange={(e) => {
                setTraceInput(e.target.value);
                setResultMsg(null);
              }}
              placeholder={active.tracePlaceholder ?? 'Type expected STDOUT…'}
              className="w-full resize-y rounded-[10px] border border-[#2B2838] bg-[#0B0A0F] p-3 font-mono text-xs leading-5 text-[#F8F7FA] placeholder:text-[#676275] focus:border-[var(--cwk-accent)] focus:outline-none"
            />
          </div>
        ) : active.kind === 'fill-blank' && active.codeTemplate && active.blanks ? (
          <div className="overflow-x-auto rounded-[10px] border border-[#2B2838] bg-[#0B0A0F] p-4 font-mono text-xs leading-7 text-[#E6E2EA]">
            <pre className="whitespace-pre-wrap font-mono">
              {active.codeTemplate.split(/(\{\{\d+\}\})/g).map((seg, idx) => {
                const match = /^\{\{(\d+)\}\}$/.exec(seg);
                if (!match) return <React.Fragment key={idx}>{seg}</React.Fragment>;
                const slotIdx = Number(match[1]);
                const slot = active.blanks?.[slotIdx];
                const val = blankInputs[slotIdx] ?? '';
                const status = blankResults ? blankResults[slotIdx] : null;
                const stateClasses =
                  status === true
                    ? 'border-[#34D399] bg-[#0E261E] text-[#D1FAE5]'
                    : status === false
                      ? 'border-[#FB7185] bg-[#2B1712] text-[#FFE4E6]'
                      : 'border-[#3D3442] bg-[#191520] text-[#F8F7FA] focus:border-[var(--cwk-accent)]';
                return (
                  <input
                    key={idx}
                    type="text"
                    value={val}
                    size={Math.max(8, slot?.placeholder?.length ?? 8, val.length + 1)}
                    spellCheck={false}
                    autoCapitalize="none"
                    autoComplete="off"
                    placeholder={slot?.placeholder ?? '___'}
                    aria-label={`Code blank ${slotIdx + 1}`}
                    onChange={(e) => {
                      const next = [...blankInputs];
                      next[slotIdx] = e.target.value;
                      setBlankInputs(next);
                      setBlankResults(null);
                      setResultMsg(null);
                    }}
                    className={`mx-0.5 inline-block rounded-md border px-2 py-0.5 font-mono text-xs outline-none transition-colors ${stateClasses}`}
                  />
                );
              })}
            </pre>
          </div>
        ) : (
          <div className="rounded-[12px] border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] p-4 text-sm text-[var(--cwk-muted)]">
            This is a hands-on Pyodide coding challenge. Open Split Studio to write and verify live
            Python code in the editor.
          </div>
        )}

        {showHint && (
          <div className="rounded-[10px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] p-3.5 text-xs leading-relaxed text-[var(--cwk-muted)]">
            {active.hints[0]}
          </div>
        )}

        {resultMsg && (
          <div
            className={`rounded-[10px] border px-4 py-3 text-xs leading-relaxed ${
              resultMsg.passed
                ? 'border-[#1F5C46] bg-[#0E261E] text-[#D1FAE5]'
                : 'border-[#6E3021] bg-[#2B1712] text-[#FFEDD5]'
            }`}
          >
            {resultMsg.text}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="cursor-pointer rounded-[8px] border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] px-3 py-1.5 font-mono text-xs text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]"
          >
            H Hint
          </button>

          <div className="flex items-center gap-3 font-mono text-xs text-[var(--cwk-subtle)]">
            <button
              type="button"
              disabled={cardIdx === 0}
              onClick={() => goCard(cardIdx - 1)}
              className="cursor-pointer hover:text-[var(--cwk-ink)] disabled:opacity-40"
            >
              ← Prev
            </button>
            <span>&middot;</span>
            <button
              type="button"
              disabled={cardIdx === challenges.length - 1}
              onClick={() => goCard(cardIdx + 1)}
              className="cursor-pointer hover:text-[var(--cwk-ink)] disabled:opacity-40"
            >
              Next →
            </button>
          </div>

          {active.kind !== 'code' ? (
            <button
              type="button"
              disabled={
                active.kind === 'mcq'
                  ? selectedIdx === null
                  : active.kind === 'trace'
                    ? !traceInput.trim()
                    : blankInputs.every((v) => !v.trim())
              }
              onClick={() => void handleSubmit()}
              className="cursor-pointer rounded-full bg-[var(--cwk-accent)] px-5 py-2 text-[13px] font-semibold text-[var(--cwk-on-accent)] shadow-sm transition-all hover:brightness-95 disabled:opacity-45"
            >
              {active.kind === 'trace'
                ? 'Check Output →'
                : active.kind === 'fill-blank'
                  ? 'Check Blanks →'
                  : 'Submit Answer →'}
            </button>
          ) : (
            onSwitchToSplit && (
              <button
                type="button"
                onClick={onSwitchToSplit}
                className="cursor-pointer rounded-full bg-[var(--cwk-accent)] px-5 py-2 text-[13px] font-semibold text-[var(--cwk-on-accent)] shadow-sm transition-all hover:brightness-95"
              >
                Open in Split Studio →
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};
