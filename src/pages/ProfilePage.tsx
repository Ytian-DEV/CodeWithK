import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  usePageMeta(
    'Settings & Profile — CodeWithK',
    'Manage your CodeWithK studio preferences, medals, and certificates.',
  );

  const navigate = useNavigate();
  const { profile, updateProfile, signOut } = useAuthStore();
  const { badges, bookmarks, certificates } = useProgressStore();
  const { theme, setTheme, sfxEnabled, setSfxEnabled } = useUiStore();

  const [displayName, setDisplayName] = useState(profile?.displayName ?? 'Christian Boyles');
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

  const handleSignOut = async () => {
    sfx.click(sfxEnabled);
    await signOut();
    navigate('/');
  };

  return (
    <FluxAppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold leading-[42px] tracking-[-0.015em] sm:text-[36px]">
              Settings &amp; Profile
            </h1>
            <p className="mt-1 text-sm text-[var(--cwk-muted)]">
              Manage your student identity, viewport theme, medals, and verified certificates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatPill type="xp" label={`${(profile?.totalXp ?? 0).toLocaleString()} XP`} />
            <StatPill type="streak" label={`${profile?.currentStreak ?? 0}d streak`} />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Student Identity */}
          <form
            onSubmit={handleSaveName}
            className="flex flex-col justify-between gap-4 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 lg:col-span-6"
          >
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-[18px] font-bold leading-6">Student Identity</h2>
                <p className="mt-1 text-xs text-[var(--cwk-muted)]">
                  Displayed on your Course Hub and printed on earned diplomas.
                </p>
              </div>

              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-xs font-medium text-[var(--cwk-muted)]"
                >
                  Display Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-[8px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-3 py-2 text-sm text-[var(--cwk-ink)] focus:border-[var(--cwk-pink)] focus:outline-none"
                />
                {nameError && <p className="mt-1.5 text-xs text-[var(--cwk-coral)]">{nameError}</p>}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cwk-border)] pt-4">
              <span className="font-mono text-xs text-[var(--cwk-muted)]">{profile?.email}</span>
              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" size="sm" pill onClick={handleSignOut}>
                  Sign out
                </Button>
                <Button type="submit" variant="primary" size="sm" pill>
                  {savedFlag ? 'Saved' : 'Save Name'}
                </Button>
              </div>
            </div>
          </form>

          {/* Workspace Theme */}
          <div className="flex flex-col justify-between gap-4 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 lg:col-span-6">
            <div>
              <h2 className="font-display text-[18px] font-bold leading-6">Workspace Theme</h2>
              <p className="mt-1 text-xs text-[var(--cwk-muted)]">
                Choose how the inner rounded stage renders inside the Velvet Obsidian frame.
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
                    className={`cursor-pointer rounded-[12px] border p-4 text-left transition-colors ${
                      selected
                        ? 'border-[var(--cwk-pink)] bg-[var(--cwk-pink-soft)]'
                        : 'border-[var(--cwk-border)] bg-[var(--cwk-elevated)] hover:border-[var(--cwk-border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--cwk-ink)]">{item.name}</span>
                      <div className="flex items-center gap-1">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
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
        <section className="grid gap-4 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 md:grid-cols-12">
          <div className="space-y-3 md:col-span-7">
            <h2 className="font-display text-[18px] font-bold leading-6">Default Lesson Layout</h2>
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
                    className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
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
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[18px] font-bold leading-6">Achievement Medals</h2>
            <StatPill
              type="badge"
              label={`${badges.length} of ${ACHIEVEMENT_BADGES.length} unlocked`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {ACHIEVEMENT_BADGES.map((badgeId) => (
              <AchievementMedal key={badgeId} id={badgeId} unlocked={badges.includes(badgeId)} />
            ))}
          </div>
        </section>

        {/* Bookmarks & Certificates */}
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6">
            <h2 className="font-display text-[18px] font-bold leading-6">Saved Bookmarks</h2>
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
                    className="flex items-center justify-between rounded-[12px] border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] px-4 py-3 text-xs transition-colors hover:border-[var(--cwk-border-strong)]"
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
            className="space-y-3 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6"
          >
            <h2 className="font-display text-[18px] font-bold leading-6">Issued Certificates</h2>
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
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] p-4"
                  >
                    <div>
                      <div className="font-display text-sm font-bold text-[var(--cwk-ink)]">
                        SciPy — Scientific Python Lab
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[var(--cwk-muted)]">
                        {cert.verificationCode} &bull; {cert.recipientName}
                      </div>
                    </div>
                    <Link
                      to={`/verify/${cert.verificationCode}`}
                      className="rounded-full bg-[var(--cwk-pink)] px-3.5 py-1.5 text-xs font-semibold text-[var(--cwk-on-pink)] transition-opacity hover:opacity-90"
                    >
                      Verify &amp; Print →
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
