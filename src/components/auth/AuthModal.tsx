import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { LogoMark } from '@/components/ui/LogoMark';
import { useAuthStore } from '@/store/useAuthStore';
import { useUiStore } from '@/store/useUiStore';
import { sfx } from '@/lib/sfx';

const authSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const AuthModal: React.FC = () => {
  const navigate = useNavigate();
  const { authModalOpen, authModalMode, openAuthModal, closeAuthModal, sfxEnabled } = useUiStore();
  const {
    signInWithEmail,
    signUpWithEmail,
    signInWithOAuth,
    signInDemo,
    loading,
    error,
    clearError,
    isDemoMode,
  } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    if (!authModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const switchMode = (mode: 'signin' | 'signup') => {
    sfx.click(sfxEnabled);
    clearError();
    setFieldErrors({});
    openAuthModal(mode);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const parsed = authSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'email') nextErrors.email = issue.message;
        if (issue.path[0] === 'password') nextErrors.password = issue.message;
      }
      setFieldErrors(nextErrors);
      sfx.error(sfxEnabled);
      return;
    }

    setFieldErrors({});
    const ok =
      authModalMode === 'signin'
        ? await signInWithEmail(parsed.data.email, parsed.data.password)
        : await signUpWithEmail(parsed.data.email, parsed.data.password);

    if (ok) {
      sfx.success(sfxEnabled);
      navigate('/hub');
    } else {
      sfx.error(sfxEnabled);
    }
  };

  const handleDemoEnter = async () => {
    sfx.success(sfxEnabled);
    await signInDemo();
    navigate('/hub');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={closeAuthModal}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-[#22202B] bg-[#111015] p-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rounded-2xl border border-[#E6E2EA] bg-[#FAF9FB] p-6 text-[#14101A]">
          <div className="mb-5 flex items-center justify-between">
            <LogoMark variant="light" showWordmark size="sm" />
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label="Close sign in dialog"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6E2EA] bg-white text-[#5D5768] hover:text-[#14101A] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-5">
            <h2 id="auth-modal-title" className="font-display text-2xl font-bold tracking-tight">
              {authModalMode === 'signin' ? 'Welcome back' : 'Create your free account'}
            </h2>
            <p className="mt-1 text-[13px] text-[#5D5768]">
              Sync your SciPy progress, mistake bank, and verified certificates across devices.
            </p>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-[#E6E2EA] bg-[#F3F1F5] p-1">
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                authModalMode === 'signup'
                  ? 'bg-white text-[#14101A] border border-[#E6E2EA]'
                  : 'text-[#5D5768] hover:text-[#14101A]'
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                authModalMode === 'signin'
                  ? 'bg-white text-[#14101A] border border-[#E6E2EA]'
                  : 'text-[#5D5768] hover:text-[#14101A]'
              }`}
            >
              Sign In
            </button>
          </div>

          {isDemoMode && (
            <div className="mb-5 rounded-xl border border-[#F28CB4] bg-[#FDEBF3] p-3.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#14101A]">Local Studio Sandbox Ready</p>
                  <p className="text-[11px] text-[#5D5768]">
                    Supabase keys are not configured—jump right in with persisted local demo data.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="dark"
                  pill
                  onClick={handleDemoEnter}
                  className="shrink-0"
                >
                  Demo Hub →
                </Button>
              </div>
            </div>
          )}

          <div className="mb-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                sfx.click(sfxEnabled);
                void signInWithOAuth('google').then(() => {
                  if (isDemoMode) navigate('/hub');
                });
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E6E2EA] bg-white px-3 py-2 text-xs font-semibold text-[#14101A] hover:border-[#CFC9D6] cursor-pointer"
            >
              Google
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                sfx.click(sfxEnabled);
                void signInWithOAuth('github').then(() => {
                  if (isDemoMode) navigate('/hub');
                });
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E6E2EA] bg-white px-3 py-2 text-xs font-semibold text-[#14101A] hover:border-[#CFC9D6] cursor-pointer"
            >
              GitHub
            </button>
          </div>

          <div className="relative my-4 flex items-center">
            <div className="w-full border-t border-[#E6E2EA]" />
            <span className="shrink-0 bg-[#FAF9FB] px-3 font-mono text-[10px] uppercase tracking-wider text-[#8A8496]">
              or email
            </span>
            <div className="w-full border-t border-[#E6E2EA]" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            <div>
              <label htmlFor="auth-email" className="mb-1 block text-xs font-semibold text-[#14101A]">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full rounded-lg border border-[#E6E2EA] bg-white px-3 py-2 text-sm text-[#14101A] placeholder:text-[#8A8496] focus:border-[#C7467B] focus:outline-none"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-[#E11D48]">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="auth-password" className="mb-1 block text-xs font-semibold text-[#14101A]">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete={authModalMode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-[#E6E2EA] bg-white px-3 py-2 text-sm text-[#14101A] placeholder:text-[#8A8496] focus:border-[#C7467B] focus:outline-none"
              />
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-[#E11D48]">{fieldErrors.password}</p>
              )}
            </div>

            {error && (
              <div className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs text-[#E11D48]">
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              pill
              loading={loading}
              className="w-full"
            >
              {authModalMode === 'signin' ? 'Sign In to Hub' : 'Create Free Account'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
