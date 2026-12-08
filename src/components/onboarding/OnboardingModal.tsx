import React, { useMemo, useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { LogoMark } from '@/components/ui/LogoMark';
import type { LessonViewMode, StudyPaceMode } from '@/lib/dataRepo';
import { useAuthStore } from '@/store/useAuthStore';
import { useUiStore } from '@/store/useUiStore';
import { sfx } from '@/lib/sfx';

const nameSchema = z
  .string()
  .trim()
  .min(2, 'Display name must be at least 2 characters.')
  .max(40, 'Keep your display name under 40 characters.');

const PACE_OPTIONS: Array<{ id: StudyPaceMode; label: string; detail: string }> = [
  { id: '1w', label: '1-Week Exam Sprint', detail: '2–3 chapters/day • Timed drills first' },
  { id: '2w', label: '2-Week Balanced', detail: '1 chapter/day • Guided + active recall' },
  { id: '4w', label: '4-Week Deep Mastery', detail: 'Leisurely pace • Extra code experiments' },
];

const VIEW_OPTIONS: Array<{ id: LessonViewMode; label: string; detail: string }> = [
  { id: 'split', label: 'Split Lab Studio', detail: 'Lesson concept + live Pyodide side-by-side' },
  { id: 'guide', label: 'Reading Guide', detail: 'Editorial walkthrough with inline runnable blocks' },
  { id: 'deck', label: 'Flashcard Deck', detail: 'Focused single-concept active recall cards' },
];

export const OnboardingModal: React.FC = () => {
  const { isAuthenticated, profile, completeOnboarding } = useAuthStore();
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);

  const [step, setStep] = useState<1 | 2>(1);
  const [displayName, setDisplayName] = useState(profile?.displayName ?? 'Student Explorer');
  const [paceMode, setPaceMode] = useState<StudyPaceMode>('2w');
  const [preferredView, setPreferredView] = useState<LessonViewMode>('split');
  const [nameError, setNameError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const initials = useMemo(() => {
    const parts = displayName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'CK';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [displayName]);

  if (!isAuthenticated || !profile || profile.onboardingCompleted) {
    return null;
  }

  const handleNext = () => {
    const parsed = nameSchema.safeParse(displayName);
    if (!parsed.success) {
      setNameError(parsed.error.issues[0]?.message ?? 'Enter a valid name.');
      sfx.error(sfxEnabled);
      return;
    }
    setNameError(null);
    sfx.click(sfxEnabled);
    setStep(2);
  };

  const handleFinish = async () => {
    const parsed = nameSchema.safeParse(displayName);
    if (!parsed.success) {
      setStep(1);
      setNameError(parsed.error.issues[0]?.message ?? 'Enter a valid name.');
      return;
    }
    setSaving(true);
    await completeOnboarding(parsed.data, paceMode, preferredView);
    sfx.streak(sfxEnabled);
    setSaving(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="w-full max-w-lg rounded-3xl border border-[#22202B] bg-[#111015] p-3">
        <div className="rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 text-[var(--cwk-ink)]">
          <div className="mb-6 flex items-center justify-between">
            <LogoMark variant="dark" showWordmark size="sm" />
            <span className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] px-3 py-1 font-mono text-[11px] text-[var(--cwk-muted)]">
              Step {step} of 2
            </span>
          </div>

          {step === 1 ? (
            <div className="space-y-5">
              <div>
                <h2 id="onboarding-title" className="font-display text-2xl font-bold">
                  Personalize your studio profile
                </h2>
                <p className="mt-1 text-[13px] text-[var(--cwk-muted)]">
                  This name appears on your Learning Hub and earned CodeWithK certificates.
                </p>
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--cwk-pink)] font-display text-base font-bold text-[var(--cwk-on-pink)]">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-[var(--cwk-ink)]">
                    {displayName.trim() || 'Student Explorer'}
                  </div>
                  <div className="truncate font-mono text-xs text-[var(--cwk-muted)]">
                    {profile.email}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="onboarding-name" className="mb-1.5 block text-xs font-semibold">
                  Display Name
                </label>
                <input
                  id="onboarding-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ada Lovelace"
                  className="w-full rounded-lg border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-3 py-2.5 text-sm text-[var(--cwk-ink)] focus:border-[var(--cwk-pink)] focus:outline-none"
                />
                {nameError && <p className="mt-1.5 text-xs text-[var(--cwk-coral)]">{nameError}</p>}
              </div>

              <div className="flex justify-end">
                <Button variant="primary" pill onClick={handleNext}>
                  Continue →
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <h2 id="onboarding-title" className="font-display text-2xl font-bold">
                  Pick your SciPy study rhythm
                </h2>
                <p className="mt-1 text-[13px] text-[var(--cwk-muted)]">
                  You can change both your study cadence and default layout anytime in Profile.
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-muted)]">
                  Study Pace
                </p>
                <div className="grid gap-2">
                  {PACE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        sfx.click(sfxEnabled);
                        setPaceMode(opt.id);
                      }}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                        paceMode === opt.id
                          ? 'border-[var(--cwk-pink)] bg-[var(--cwk-pink-soft)]'
                          : 'border-[var(--cwk-border)] bg-[var(--cwk-elevated)] hover:border-[var(--cwk-border-strong)]'
                      }`}
                    >
                      <div>
                        <div className="text-[13px] font-semibold text-[var(--cwk-ink)]">{opt.label}</div>
                        <div className="text-xs text-[var(--cwk-muted)]">{opt.detail}</div>
                      </div>
                      <span
                        className={`h-3.5 w-3.5 rounded-full border ${
                          paceMode === opt.id
                            ? 'border-[var(--cwk-pink)] bg-[var(--cwk-pink)]'
                            : 'border-[var(--cwk-border-strong)]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-muted)]">
                  Preferred Desktop Workspace
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {VIEW_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        sfx.click(sfxEnabled);
                        setPreferredView(opt.id);
                      }}
                      className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                        preferredView === opt.id
                          ? 'border-[var(--cwk-pink)] bg-[var(--cwk-pink-soft)]'
                          : 'border-[var(--cwk-border)] bg-[var(--cwk-elevated)] hover:border-[var(--cwk-border-strong)]'
                      }`}
                    >
                      <div className="text-xs font-semibold text-[var(--cwk-ink)]">{opt.label}</div>
                      <div className="mt-1 text-[11px] leading-snug text-[var(--cwk-muted)]">
                        {opt.detail}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button variant="ghost" onClick={() => setStep(1)}>
                  ← Back
                </Button>
                <Button variant="primary" pill loading={saving} onClick={handleFinish}>
                  Start Track #1: SciPy
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
