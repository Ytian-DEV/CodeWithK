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
  const { theme, sfxEnabled } = useUiStore();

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="cwk-refracted-glass relative w-full max-w-lg overflow-hidden rounded-[30px] p-6 text-[var(--cwk-ink)] shadow-2xl sm:p-8">
        <div
          className="cwk-dot-grid pointer-events-none absolute inset-x-0 top-0 h-44 opacity-70"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <div className="mb-6 flex items-center justify-between">
            <LogoMark variant={theme === 'dark' ? 'dark' : 'light'} showWordmark size="sm" />
            <span className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/80 px-3 py-1 font-mono text-[11px] font-medium text-[var(--cwk-muted)] shadow-2xs">
              Step {step} of 2
            </span>
          </div>

          {step === 1 ? (
            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <span className="cwk-sense-orb mt-1 h-9 w-9 shrink-0 rounded-full" aria-hidden="true" />
                <div>
                  <h2 id="onboarding-title" className="font-display text-2xl font-bold leading-tight">
                    Personalize your studio profile
                  </h2>
                  <p className="mt-1 text-[13px] text-[var(--cwk-muted)]">
                    This name appears on your Dashboard and earned CodeWithK certificates.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-[20px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)]/85 p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--cwk-accent)] font-display text-base font-bold text-[var(--cwk-on-accent)] shadow-sm">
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
                <label htmlFor="onboarding-name" className="mb-1.5 block text-xs font-semibold text-[var(--cwk-muted)]">
                  Display Name
                </label>
                <input
                  id="onboarding-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ada Lovelace"
                  className="w-full rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-bg)]/85 px-4 py-2.5 text-sm text-[var(--cwk-ink)] transition-all focus:border-[var(--cwk-accent)] focus:bg-[var(--cwk-surface)] focus:ring-4 focus:ring-[var(--cwk-accent)]/12 focus:outline-none"
                />
                {nameError && <p className="mt-1.5 text-xs text-[var(--cwk-coral)]">{nameError}</p>}
              </div>

              <div className="flex justify-end pt-1">
                <Button
                  variant="primary"
                  pill
                  onClick={handleNext}
                  className="shadow-[0_10px_24px_-6px_rgba(217,103,127,0.45)]"
                >
                  Continue →
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <span className="cwk-sense-orb mt-1 h-9 w-9 shrink-0 rounded-full" aria-hidden="true" />
                <div>
                  <h2 id="onboarding-title" className="font-display text-2xl font-bold leading-tight">
                    Pick your SciPy study rhythm
                  </h2>
                  <p className="mt-1 text-[13px] text-[var(--cwk-muted)]">
                    You can change both your study cadence and default layout anytime in Settings.
                  </p>
                </div>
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
                      onClick={() => setPaceMode(opt.id)}
                      className={`flex cursor-pointer items-center justify-between rounded-[20px] border px-4 py-3 text-left transition-colors ${
                        paceMode === opt.id
                          ? 'border-[var(--cwk-accent)] bg-[var(--cwk-accent-soft)]'
                          : 'border-[var(--cwk-border)] bg-[var(--cwk-bg)]/85 hover:border-[var(--cwk-border-strong)]'
                      }`}
                    >
                      <div>
                        <div className="text-[13px] font-semibold text-[var(--cwk-ink)]">{opt.label}</div>
                        <div className="text-xs text-[var(--cwk-muted)]">{opt.detail}</div>
                      </div>
                      <span
                        className={`h-3.5 w-3.5 rounded-full border ${
                          paceMode === opt.id
                            ? 'border-[var(--cwk-accent)] bg-[var(--cwk-accent)]'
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
                      onClick={() => setPreferredView(opt.id)}
                      className={`cursor-pointer rounded-[20px] border p-3 text-left transition-colors ${
                        preferredView === opt.id
                          ? 'border-[var(--cwk-accent)] bg-[var(--cwk-accent-soft)]'
                          : 'border-[var(--cwk-border)] bg-[var(--cwk-bg)]/85 hover:border-[var(--cwk-border-strong)]'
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
                <Button variant="ghost" pill onClick={() => setStep(1)}>
                  ← Back
                </Button>
                <Button
                  variant="primary"
                  pill
                  loading={saving}
                  onClick={handleFinish}
                  className="shadow-[0_10px_24px_-6px_rgba(217,103,127,0.45)]"
                >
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
