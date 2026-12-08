import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Compass,
  HelpCircle,
  LogOut,
  Menu,
  RotateCcw,
  User,
  X,
} from 'lucide-react';
import { LogoMark } from '@/components/ui/LogoMark';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useUiStore } from '@/store/useUiStore';
import { sfx } from '@/lib/sfx';

interface FluxAppShellProps {
  children: React.ReactNode;
}

const PACE_LABELS = {
  '1w': '1-Week Sprint',
  '2w': '2-Week Balanced',
  '4w': '4-Week Deep Dive',
} as const;

export const FluxAppShell: React.FC<FluxAppShellProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { signOut } = useAuthStore();
  const { mistakes, studyPlan, certificates } = useProgressStore();
  const { sfxEnabled, setShortcutsOpen } = useUiStore();

  const openMistakesCount = mistakes.filter((m) => !m.resolved).length;

  const navItems = [
    {
      label: 'Course Hub',
      to: '/hub',
      icon: Compass,
      active: location.pathname === '/hub',
      badge: undefined as number | undefined,
    },
    {
      label: 'SciPy Lab',
      to: '/tracks/scipy',
      icon: BookOpen,
      active:
        location.pathname.startsWith('/tracks/scipy') &&
        !location.pathname.includes('/mistakes'),
      badge: undefined as number | undefined,
    },
    {
      label: 'Mistake Bank',
      to: '/tracks/scipy/mistakes',
      icon: RotateCcw,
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
    {
      label: 'Profile',
      to: '/profile',
      icon: User,
      active: location.pathname === '/profile',
      badge: undefined as number | undefined,
    },
  ];

  const handleSignOut = async () => {
    sfx.click(sfxEnabled);
    await signOut();
    navigate('/');
  };

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <Link to="/hub" className="inline-flex items-center" onClick={() => setMobileOpen(false)}>
            <LogoMark variant="dark" showWordmark size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#22202B] text-[#9B96A8] hover:text-[#F8F7FA] lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => {
                  sfx.click(sfxEnabled);
                  setMobileOpen(false);
                }}
                className={`flex items-center justify-between rounded-full px-3.5 py-2.5 text-[13px] transition-colors ${
                  item.active
                    ? 'bg-[#F8F7FA] font-semibold text-[#14101A]'
                    : 'font-medium text-[#9B96A8] hover:bg-[#191720] hover:text-[#F8F7FA]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                      item.active
                        ? 'bg-[#F6A9C6] text-[#14101A]'
                        : 'bg-[#191720] text-[#F6A9C6] border border-[#22202B]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl bg-[#F6A9C6] p-4 text-[#14101A]">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#14101A]/75">
            {PACE_LABELS[studyPlan.paceMode]}
          </p>
          <p className="mt-1 font-display text-sm font-bold leading-snug">
            Next: Ch. 04 Optimizers
          </p>
          <p className="mt-1 text-xs text-[#14101A]/80">
            Resume your BFGS convergence drill right where you left off.
          </p>
          <Link
            to="/tracks/scipy/lesson/scipy-04"
            onClick={() => {
              sfx.click(sfxEnabled);
              setMobileOpen(false);
            }}
            className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-[#14101A] px-3.5 py-2 text-xs font-semibold text-[#F8F7FA] transition-opacity hover:opacity-90"
          >
            Continue Lab →
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={() => setShortcutsOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-[#9B96A8] hover:text-[#F8F7FA] cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Shortcuts</span>
            <kbd className="rounded border border-[#22202B] bg-[#191720] px-1 font-mono text-[10px]">
              ?
            </kbd>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-[#9B96A8] hover:text-[#FB7185] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#09080C] p-2 sm:p-4">
      <div className="mx-auto flex min-h-[calc(100vh-1rem)] max-w-[1440px] flex-col rounded-[24px] border border-[#22202B] bg-[#111015] p-2 sm:min-h-[calc(100vh-2rem)] sm:p-3 lg:flex-row lg:gap-3">
        {/* Mobile header bar inside Obsidian Shell */}
        <div className="mb-2 flex items-center justify-between px-2 py-1 lg:hidden">
          <Link to="/hub" className="inline-flex items-center">
            <LogoMark variant="dark" showWordmark size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#22202B] bg-[#191720] text-[#F8F7FA] cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>

        {/* Desktop Left Obsidian Rail */}
        <aside className="hidden w-[228px] shrink-0 p-2 lg:block">{renderSidebarBody()}</aside>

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
        <main className="flex-1 overflow-x-hidden rounded-[20px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] p-4 text-[var(--cwk-ink)] sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};
