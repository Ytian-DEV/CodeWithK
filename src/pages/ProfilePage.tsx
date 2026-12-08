import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Bookmark, Check, Volume2 } from 'lucide-react';
import { z } from 'zod';
import { FluxAppShell } from '@/components/layout/FluxAppShell';
import { AchievementMedal } from '@/components/ui/AchievementMedal';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatPill } from '@/components/ui/StatPill';
import { ACHIEVEMENT_BADGES } from '@/engine/trackRegistry';
import type { LessonViewMode } from '@/lib/dataRepo';
import { sfx } from '@/lib/sfx';
import { usePageMeta } from '@/lib/usePageMeta';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useUiStore } from '@/store/useUiStore';
import { THEME_REGISTRY, type ThemeId } from '@/styles/themeRegistry';

const nameSchema = z
  .string()
  .trim()
  .min(2, 'Display name must be at least 2 characters.')
  .max(40, 'Display name must be 40 characters or fewer.');

export const ProfilePage: React.FC = () => {
  usePageMeta('Profile & Settings — CodeWithK', 'Manage your CodeWithK studio preferences, medals, and certificates.');

  const { profile, updateProfile } = useAuthStore();
  const { badges, bookmarks, certificates } = useProgressStore();
  const { theme, setTheme, sfxEnabled, setSfxEnabled } = useUiStore();

  const [displayName, setDisplayName] = useState(profile?.displayName ?? 'Student Explorer');
  const [nameError, setNameError] = useState<string | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    if (profile?.displayName) {
      setDisplayName(profile.displayName);
    }
  }, [profile?.displayName]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = nameSchema.safeParse(displayName);
    if (!parsed.success) {
      setNameError(parsed.error.issues[0]?.message ?? 'Invalid display name.');
      sfx.error(sfxEnabled);
      return;
    }
    setNameError(null);
    await updateProfile({ displayName: parsed.data });
    sfx.success(sfxEnabled);
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 2200);
  };

  const handleThemeSelect = async (nextTheme: ThemeId) => {
    sfx.click(sfxEnabled);
    setTheme(nextTheme);
    await updateProfile({ preferredTheme: nextTheme });
  };

  const handleViewSelect = async (nextView: LessonViewMode) => {
    sfx.click(sfxEnabled);
    await updateProfile({ preferredView: nextView });
  };

  const handleToggleSfx = async () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    if (next) sfx.success(true);
    await updateProfile({ sfxEnabled: next });
  };

  return (
    <FluxAppShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--cwk-border)] pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-pink-ink)]">
              Studio Settings
            </p>
            <h1 className="font-display text-3xl font-bold tracking-[-0.03em]">
              Profile &amp; Credentials
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatPill type="xp" label={`${(profile?.totalXp ?? 0).toLocaleString()} XP`} />
            <StatPill type="streak" label={`${profile?.currentStreak ?? 0}d streak`} />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Display Name & Account */}
          <form
            onSubmit={handleSaveName}
            className="space-y-4 rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 lg:col-span-6"
          >
            <div>
              <h2 className="font-display text-lg font-bold">Student Identity</h2>
              <p className="text-xs text-[var(--cwk-muted)]">
                Displayed on your Course Hub and printed on earned diplomas.
              </p>
            </div>

            <div>
              <label htmlFor="profile-name" className="mb-1.5 block text-xs font-semibold">
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-lg border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-3 py-2 text-sm text-[var(--cwk-ink)] focus:border-[var(--cwk-pink)] focus:outline-none"
              />
              {nameError && <p className="mt-1.5 text-xs text-[var(--cwk-coral)]">{nameError}</p>}
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="font-mono text-xs text-[var(--cwk-muted)]">{profile?.email}</span>
              <Button type="submit" variant="primary" size="sm" pill>
                {savedFlag ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Saved
                  </>
                ) : (
                  'Save Name'
                )}
              </Button>
            </div>
          </form>

          {/* Theme Picker */}
          <div className="space-y-4 rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 lg:col-span-6">
            <div>
              <h2 className="font-display text-lg font-bold">Workspace Theme</h2>
              <p className="text-xs text-[var(--cwk-muted)]">
                Pick how the inner viewport renders inside the Velvet Obsidian frame.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {THEME_REGISTRY.map((item) => {
                const selected = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleThemeSelect(item.id)}
                    className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--cwk-pink)] bg-[var(--cwk-pink-soft)]'
                        : 'border-[var(--cwk-border)] bg-[var(--cwk-elevated)] hover:border-[var(--cwk-border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--cwk-ink)]">{item.name}</span>
                      <div className="flex items-center gap-1">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/20"
                          style={{ backgroundColor: item.previewBg }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full"
                          style={{ backgroundColor: item.previewAccent }}
                        />
                      </div>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-[var(--cwk-muted)]">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Workspace Mode & Micro-SFX */}
        <section className="grid gap-4 rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 md:grid-cols-12">
          <div className="space-y-3 md:col-span-7">
            <h2 className="font-display text-lg font-bold">Default Lesson Layout</h2>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'split', label: 'Split Studio' },
                  { id: 'guide', label: 'Reading Guide' },
                  { id: 'deck', label: 'Flashcard Deck' },
                ] as const
              ).map((mode) => {
                const active = (profile?.preferredView ?? 'split') === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => handleViewSelect(mode.id)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--cwk-pink)] bg-[var(--cwk-pink)] text-[var(--cwk-on-pink)]'
                        : 'border-[var(--cwk-border)] bg-[var(--cwk-elevated)] text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cwk-border)] pt-4 md:col-span-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <div>
              <h3 className="text-sm font-bold">Micro-SFX Audio</h3>
              <p className="text-xs text-[var(--cwk-muted)]">Subtle chimes for runs &amp; streaks.</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => sfx.success(true)}>
                <Volume2 className="h-3.5 w-3.5" />
                Test Chime
              </Button>
              <Button
                variant={sfxEnabled ? 'primary' : 'ghost'}
                size="sm"
                pill
                onClick={handleToggleSfx}
              >
                {sfxEnabled ? 'On' : 'Muted'}
              </Button>
            </div>
          </div>
        </section>

        {/* Achievement Medals */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold">Achievement Medals</h2>
              <p className="text-xs text-[var(--cwk-muted)]">
                Earned automatically through lab milestones and exam scores.
              </p>
            </div>
            <StatPill type="badge" label={`${badges.length} of ${ACHIEVEMENT_BADGES.length} unlocked`} />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {ACHIEVEMENT_BADGES.map((badgeId) => (
              <AchievementMedal key={badgeId} id={badgeId} unlocked={badges.includes(badgeId)} />
            ))}
          </div>
        </section>

        {/* Bookmarks & Certificates */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6">
            <div className="flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-[var(--cwk-pink-ink)]" />
              <h2 className="font-display text-lg font-bold">Saved Bookmarks</h2>
            </div>
            {bookmarks.length === 0 ? (
              <EmptyState
                title="No bookmarks yet"
                description="Press B inside any SciPy lesson to pin formulas or notes for rapid exam review."
              />
            ) : (
              <div className="space-y-2">
                {bookmarks.map((bm) => (
                  <Link
                    key={`${bm.chapterId}-${bm.blockId}`}
                    to={`/tracks/${bm.trackId}/lesson/${bm.chapterId}`}
                    className="flex items-center justify-between rounded-xl border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] px-4 py-3 text-xs hover:border-[var(--cwk-border-strong)]"
                  >
                    <div>
                      <div className="font-semibold text-[var(--cwk-ink)]">{bm.chapterTitle}</div>
                      <div className="font-mono text-[11px] text-[var(--cwk-muted)]">
                        Section: {bm.blockId}
                      </div>
                    </div>
                    <span className="font-mono text-[var(--cwk-pink-ink)]">Open →</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div
            id="certificates"
            className="space-y-3 rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6"
          >
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[var(--cwk-mint)]" />
              <h2 className="font-display text-lg font-bold">Issued Certificates</h2>
            </div>
            {certificates.length === 0 ? (
              <EmptyState
                title="No certificates issued yet"
                description="Score 80% or higher on the 10-chapter SciPy Mock Exam to unlock your printable diploma."
              />
            ) : (
              <div className="space-y-2">
                {certificates.map((cert) => (
                  <div
                    key={cert.verificationCode}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] p-4"
                  >
                    <div>
                      <div className="font-display text-sm font-bold text-[var(--cwk-ink)]">
                        SciPy — Scientific Python Lab
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[var(--cwk-muted)]">
                        Code: {cert.verificationCode} • {cert.recipientName}
                      </div>
                    </div>
                    <Link
                      to={`/verify/${cert.verificationCode}`}
                      className="rounded-full bg-[var(--cwk-pink)] px-3.5 py-1.5 text-xs font-semibold text-[var(--cwk-on-pink)] hover:opacity-90"
                    >
                      Verify &amp; Print Diploma →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </FluxAppShell>
  );
};
