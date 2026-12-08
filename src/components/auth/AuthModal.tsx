import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { z } from 'zod';
import { LogoMark } from '@/components/ui/LogoMark';
import { sfx } from '@/lib/sfx';
import { useAuthStore } from '@/store/useAuthStore';
import { useUiStore } from '@/store/useUiStore';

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

  const isSignIn = authModalMode === 'signin';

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
    const ok = isSignIn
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
        className="w-full max-w-[440px] rounded-[20px] border border-[#22202B] bg-[#111015] p-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-4 rounded-[14px] bg-[#FAF9FB] p-7 text-[#14101A]">
          <div className="flex items-center gap-3">
            <LogoMark variant="light" size="lg" />
            <h2
              id="auth-modal-title"
              className="flex-1 font-display text-2xl font-bold leading-[30px] tracking-[-0.01em] text-[#14101A]"
            >
              {isSignIn ? 'Sign in to CodeWithK' : 'Join CodeWithK'}
            </h2>
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label="Close sign in dialog"
              className="cursor-pointer rounded-lg p-1.5 text-[#8A8496] transition-colors hover:text-[#14101A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="text-sm leading-[22px] text-[#5D5768]">
            Save your chapter mastery, Mistakes Vault, and verifiable SciPy certificates.
          </p>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                sfx.click(sfxEnabled);
                void signInWithOAuth('google').then(() => {
                  if (isDemoMode) navigate('/hub');
                });
              }}
              className="w-full cursor-pointer rounded-[8px] border border-[#E6E2EA] bg-white px-4 py-2.5 text-[13px] font-semibold leading-[18px] text-[#14101A] transition-colors hover:border-[#CFC9D6] disabled:opacity-50"
            >
              Continue with Google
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
              className="w-full cursor-pointer rounded-[8px] border border-[#E6E2EA] bg-white px-4 py-2.5 text-[13px] font-semibold leading-[18px] text-[#14101A] transition-colors hover:border-[#CFC9D6] disabled:opacity-50"
            >
              Continue with GitHub
            </button>
          </div>

          <div className="py-1 text-center text-xs font-medium text-[#8A8496]">
            or continue with email
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="auth-email" className="text-xs font-medium text-[#5D5768]">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="w-full rounded-[8px] border border-[#E6E2EA] bg-white px-3 py-2.5 text-sm leading-[22px] text-[#14101A] placeholder:text-[#8A8496] focus:border-[#C7467B] focus:outline-none"
              />
              {fieldErrors.email && (
                <p className="text-xs text-[#E11D48]">{fieldErrors.email}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="auth-password" className="text-xs font-medium text-[#5D5768]">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete={isSignIn ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-[8px] border border-[#E6E2EA] bg-white px-3 py-2.5 text-sm leading-[22px] text-[#14101A] placeholder:text-[#8A8496] focus:border-[#C7467B] focus:outline-none"
              />
              {fieldErrors.password && (
                <p className="text-xs text-[#E11D48]">{fieldErrors.password}</p>
              )}
            </div>

            {error && (
              <div className="rounded-[8px] border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs text-[#E11D48]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full cursor-pointer rounded-full bg-[#14101A] px-6 py-3 text-[13px] font-semibold leading-[18px] text-[#F8F7FA] transition-colors hover:bg-[#221D2B] disabled:opacity-50"
            >
              {loading
                ? 'Authenticating...'
                : isSignIn
                  ? 'Sign In →'
                  : 'Create Free Account →'}
            </button>
          </form>

          <div className="text-center text-xs text-[#5D5768]">
            {isSignIn ? (
              <>
                New to CodeWithK?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="cursor-pointer font-semibold text-[#14101A] underline decoration-[#CFC9D6] underline-offset-4 hover:decoration-[#14101A]"
                >
                  Create a free account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="cursor-pointer font-semibold text-[#14101A] underline decoration-[#CFC9D6] underline-offset-4 hover:decoration-[#14101A]"
                >
                  Sign in
                </button>
              </>
            )}
          </div>

          {isDemoMode && (
            <button
              type="button"
              onClick={handleDemoEnter}
              className="cursor-pointer text-center font-mono text-xs leading-[18px] text-[#8A8496] underline decoration-[#CFC9D6] underline-offset-4 transition-colors hover:text-[#14101A]"
            >
              Local demo fallback supported — enter Demo Hub →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
