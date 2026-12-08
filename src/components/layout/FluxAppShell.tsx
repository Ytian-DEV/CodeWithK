import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { LogoMark } from '@/components/ui/LogoMark';
import { sfx } from '@/lib/sfx';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useUiStore } from '@/store/useUiStore';

interface FluxAppShellProps {
  children: React.ReactNode;
}

const PACE_CONFIG = {
  '1w': { label: '1-Week Cram Sprint', totalDays: 7 },
  '2w': { label: '2-Week Exam Sprint', totalDays: 14 },
  '4w': { label: '4-Week Deep Study', totalDays: 28 },
} as const;

export const FluxAppShell: React.FC<FluxAppShellProps> = ({ children }) => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const profile = useAuthStore((s) => s.profile);
  const { mistakes, studyPlan, certificates } = useProgressStore();
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);

  const openMistakesCount = mistakes.filter((m) => !m.resolved).length;
  const pace = PACE_CONFIG[studyPlan.paceMode];
  const currentDay = Math.min(pace.totalDays, Math.max(1, studyPlan.completedDays.length + 1));
  const pacePct = Math.round((currentDay / pace.totalDays) * 100);

  const navItems = [
    {
      label: 'Overview',
      to: '/hub',
      active: location.pathname === '/hub',
      badge: openMistakesCount > 0 && location.pathname === '/hub' ? openMistakesCount : undefined,
    },
    {
      label: 'SciPy Track',
      to: '/tracks/scipy',
      active:
        location.pathname === '/tracks/scipy' ||
        location.pathname.startsWith('/tracks/scipy/lesson'),
      badge: undefined as number | undefined,
    },
    {
      label: 'Pyodide Lab',
      to: '/tracks/scipy/lab',
      active: location.pathname.includes('/tracks/scipy/lab'),
      badge: undefined as number | undefined,
    },
    {
      label: 'Mistakes Vault',
      to: '/tracks/scipy/mistakes',
      active: location.pathname.includes('/mistakes'),
      badge: openMistakesCount > 0 ? openMistakesCount : undefined,
    },
    {
      label: 'Flashcards',
      to: '/tracks/scipy/deck',
      active: location.pathname.includes('/deck'),
      badge: undefined as number | undefined,
    },
    {
      label: 'Certificates',
      to: certificates[0] ? `/verify/${certificates[0].verificationCode}` : '/profile#certificates',
      active: location.pathname.startsWith('/verify'),
      badge: undefined as number | undefined,
    },
    {
      label: 'Settings',
      to: '/profile',
      active: location.pathname === '/profile',
      badge: undefined as number | undefined,
    },
  ];

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between pl-1">
          <Link
            to="/hub"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center"
          >
            <LogoMark variant="dark" showWordmark size="lg" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#22202B] text-[#9B96A8] hover:text-[#F8F7FA] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="flex flex-col gap-1">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => {
                sfx.click(sfxEnabled);
                setMobileOpen(false);
              }}
              className={`flex items-center justify-between gap-2 rounded-full px-4 py-2.5 text-[13px] font-semibold leading-[18px] transition-colors ${
                item.active
                  ? 'bg-[#F8F7FA] text-[#14101A]'
                  : 'text-[#9B96A8] hover:text-[#F8F7FA]'
              }`}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="rounded-full bg-[#F6A9C6] px-[7px] py-[2px] font-mono text-xs leading-[18px] text-[#14101A]">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>

      {/* Bottom Sakura Sprint Card */}
      <div className="flex flex-col gap-3 rounded-[16px] bg-[#F6A9C6] p-4 text-[#14101A]">
        <p className="font-mono text-xs leading-[18px] text-[#14101A]">STUDY PACE</p>
        <p className="font-display text-[18px] font-bold leading-6 text-[#14101A]">
          {pace.label}
        </p>
        <p className="text-xs font-medium leading-4 text-[#14101A]">
          Day {currentDay} of {pace.totalDays} &nbsp;&bull;&nbsp; {profile?.currentStreak ?? 0}d
          streak
        </p>
        <div className="h-1 w-full overflow-hidden rounded-full bg-[#D985A7]">
          <div
            className="h-full rounded-full bg-[#14101A]"
            style={{ width: `${pacePct}%` }}
          />
        </div>
        <Link
          to="/tracks/scipy/lab"
          onClick={() => {
            sfx.click(sfxEnabled);
            setMobileOpen(false);
          }}
          className="inline-flex w-full items-center justify-center rounded-full bg-[#14101A] px-4 py-2.5 text-[13px] font-semibold leading-[18px] text-[#F8F7FA] transition-opacity hover:opacity-90"
        >
          Continue Lab →
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#09080C] p-2 sm:p-4">
      <div className="mx-auto flex min-h-[calc(100vh-1rem)] max-w-[1440px] flex-col rounded-[24px] bg-[#111015] p-3 sm:min-h-[calc(100vh-2rem)] sm:p-4 lg:flex-row lg:gap-4">
        {/* Mobile header bar inside Obsidian Shell */}
        <div className="mb-3 flex items-center justify-between px-1 py-1 lg:hidden">
          <Link to="/hub" className="inline-flex items-center">
            <LogoMark variant="dark" showWordmark size="md" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#22202B] bg-[#191720] text-[#F8F7FA]"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>

        {/* Desktop Left Obsidian Rail */}
        <aside className="hidden w-[232px] shrink-0 px-2 pt-4 pb-2 lg:block">
          {renderSidebarBody()}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 flex bg-black/75 lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <aside
              className="h-full w-[264px] border-r border-[#22202B] bg-[#111015] p-4"
              onClick={(e) => e.stopPropagation()}
            >
              {renderSidebarBody()}
            </aside>
          </div>
        )}

        {/* Inner Rounded Viewport */}
        <main className="min-w-0 flex-1 overflow-x-hidden rounded-[20px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] p-5 text-[var(--cwk-ink)] sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};
