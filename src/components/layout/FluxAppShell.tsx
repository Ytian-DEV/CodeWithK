import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  LayoutGrid,
  LogOut,
  Menu,
  Settings,
  Terminal,
  X,
} from 'lucide-react';
import { LogoMark } from '@/components/ui/LogoMark';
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
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);
  const theme = useUiStore((s) => s.theme);
  const { mistakes, studyPlan, certificates } = useProgressStore();

  const openMistakesCount = mistakes.filter((m) => !m.resolved).length;
  const pace = PACE_CONFIG[studyPlan.paceMode];
  const completedDaysCount = studyPlan.completedDays.length;
  const pacePct = Math.min(100, Math.round((completedDaysCount / pace.totalDays) * 100));
  const streak = profile?.currentStreak ?? 0;
  const logoVariant = theme === 'dark' ? 'dark' : 'light';

  const generalNav = [
    {
      label: 'Dashboard',
      to: '/hub',
      icon: LayoutGrid,
      active: location.pathname === '/hub',
      badge: undefined as number | undefined,
    },
    {
      label: 'Pyodide Lab',
      to: '/tracks/scipy/lab',
      icon: Terminal,
      active: location.pathname.includes('/lab'),
      badge: undefined as number | undefined,
    },
    {
      label: 'Mistakes Vault',
      to: '/tracks/scipy/mistakes',
      icon: AlertCircle,
      active: location.pathname.includes('/mistakes'),
      badge: openMistakesCount > 0 ? openMistakesCount : undefined,
    },
    {
      label: 'Certificates',
      to: certificates[0] ? `/verify/${certificates[0].verificationCode}` : '/profile#certificates',
      icon: Award,
      active: location.pathname.startsWith('/verify'),
      badge: certificates.length > 0 ? certificates.length : undefined,
    },
  ];

  const accountNav = [
    {
      label: 'Settings',
      to: '/profile',
      icon: Settings,
      active: location.pathname === '/profile',
    },
  ];

  const handleSignOut = async () => {
    setMobileOpen(false);
    await signOut();
    navigate('/');
  };

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="flex flex-col gap-7">
        <div className="flex items-center justify-between pl-1">
          <Link
            to="/hub"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center"
          >
            <LogoMark variant={logoVariant} showWordmark size="md" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="flex flex-col gap-6">
          {/* GENERAL */}
          <div className="flex flex-col gap-1.5">
            <p className="px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--cwk-subtle)]">
              General
            </p>
            {generalNav.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  style={
                    item.active
                      ? { boxShadow: 'var(--cwk-pill-active-shadow)' }
                      : undefined
                  }
                  className={`flex items-center justify-between gap-2.5 rounded-full px-4 py-2.5 text-[13px] transition-all ${
                    item.active
                      ? 'bg-[var(--cwk-pill-active-bg)] font-semibold text-[var(--cwk-pill-active-ink)]'
                      : 'font-medium text-[var(--cwk-muted)] hover:bg-[var(--cwk-surface)]/60 hover:text-[var(--cwk-ink)]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        item.active ? 'text-[var(--cwk-accent)]' : 'text-[var(--cwk-subtle)]'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="rounded-full bg-[var(--cwk-accent-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--cwk-accent-ink)]">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* ACCOUNT */}
          <div className="flex flex-col gap-1.5">
            <p className="px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--cwk-subtle)]">
              Account
            </p>
            {accountNav.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  style={
                    item.active
                      ? { boxShadow: 'var(--cwk-pill-active-shadow)' }
                      : undefined
                  }
                  className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-[13px] transition-all ${
                    item.active
                      ? 'bg-[var(--cwk-pill-active-bg)] font-semibold text-[var(--cwk-pill-active-ink)]'
                      : 'font-medium text-[var(--cwk-muted)] hover:bg-[var(--cwk-surface)]/60 hover:text-[var(--cwk-ink)]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      item.active ? 'text-[var(--cwk-accent)]' : 'text-[var(--cwk-subtle)]'
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={handleSignOut}
              className="flex cursor-pointer items-center gap-3 rounded-full px-4 py-2.5 text-left text-[13px] font-medium text-[var(--cwk-muted)] transition-all hover:bg-[var(--cwk-surface)]/60 hover:text-[var(--cwk-ink)]"
            >
              <LogOut className="h-4 w-4 shrink-0 text-[var(--cwk-subtle)]" />
              <span>Log out</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Compact Study Pace Card */}
      <div className="cwk-refracted-glass flex flex-col gap-2.5 rounded-[22px] p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--cwk-accent-ink)]">
            Study Pace
          </p>
          <span className="font-mono text-[11px] font-semibold text-[var(--cwk-subtle)]">
            {pacePct}%
          </span>
        </div>
        <p className="font-display text-[15px] font-bold leading-5 text-[var(--cwk-ink)]">
          {pace.label}
        </p>
        <p className="text-xs leading-4 text-[var(--cwk-muted)]">
          {completedDaysCount > 0 ? `Day ${completedDaysCount} of ${pace.totalDays}` : 'No days logged yet'}
          {streak > 0 ? ` · ${streak}d streak` : ''}
        </p>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--cwk-elevated)]">
          <div
            className="h-full rounded-full bg-[var(--cwk-accent)] transition-all duration-300"
            style={{ width: `${pacePct}%` }}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="cwk-ambient-canvas flex min-h-screen w-full flex-col lg:flex-row">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between px-4 py-3 lg:hidden">
        <Link to="/hub" className="inline-flex items-center">
          <LogoMark variant={logoVariant} showWordmark size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] text-[var(--cwk-ink)] shadow-sm"
        >
          <Menu className="h-4 w-4" />
        </button>
      </div>

      {/* Desktop Soft Alabaster Left Rail */}
      <aside className="hidden w-[248px] shrink-0 px-4 py-6 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="cwk-ambient-canvas h-full w-[268px] border-r border-[var(--cwk-border)] p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarBody()}
          </aside>
        </div>
      )}

      {/* Full-Height / Full-Width Rounded Off-White Workspace Canvas */}
      <div className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-4 lg:py-4 lg:pl-0 lg:pr-4">
        <main
          id="main-content"
          style={{ boxShadow: 'var(--cwk-card-shadow)' }}
          className="relative min-h-full w-full flex-1 overflow-x-hidden rounded-[30px] border border-[var(--cwk-border)] bg-[var(--cwk-surface-soft)] p-5 text-[var(--cwk-ink)] backdrop-blur-xl sm:p-8"
        >
          <div className="cwk-dot-grid pointer-events-none absolute inset-x-0 top-0 h-60 opacity-65" aria-hidden="true" />
          <div
            aria-hidden="true"
            className="cwk-art-peach pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="cwk-art-rose pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
          />
          <div className="relative z-10 mx-auto w-full max-w-[1360px]">{children}</div>
        </main>
      </div>
    </div>
  );
};
