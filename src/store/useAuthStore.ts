import { create } from 'zustand';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { dataRepo, type StudyPaceMode, type UserProfile } from '@/lib/dataRepo';
import { useProgressStore } from './useProgressStore';
import { useUiStore } from './useUiStore';

interface AuthState {
  initialized: boolean;
  loading: boolean;
  isDemoMode: boolean;
  isAuthenticated: boolean;
  profile: UserProfile | null;
  error: string | null;
  initialize: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  signUpWithEmail: (email: string, password: string) => Promise<boolean>;
  signInWithOAuth: (provider: 'google' | 'github') => Promise<void>;
  signInDemo: (email?: string) => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  syncProfile: (profile: UserProfile) => void;
  completeOnboarding: (displayName: string, paceMode: StudyPaceMode, preferredView: 'split' | 'guide' | 'deck') => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

const DEMO_SESSION_KEY = 'cwk:demo_signed_in';

export const useAuthStore = create<AuthState>((set, get) => ({
  initialized: false,
  loading: true,
  isDemoMode: !isSupabaseConfigured,
  isAuthenticated: false,
  profile: null,
  error: null,

  initialize: async () => {
    if (get().initialized) return;
    set({ loading: true, error: null });

    if (!isSupabaseConfigured || !supabase) {
      let signedIn = false;
      try {
        signedIn = window.localStorage.getItem(DEMO_SESSION_KEY) === 'true';
      } catch {
        signedIn = false;
      }

      if (signedIn) {
        const bundle = await dataRepo.loadUserBundle('demo-student', 'student@codewithk.dev');
        useProgressStore.getState().hydrate(bundle);
        useUiStore.getState().setSfxEnabled(bundle.profile.sfxEnabled);
        set({
          initialized: true,
          loading: false,
          isDemoMode: true,
          isAuthenticated: true,
          profile: bundle.profile,
        });
      } else {
        set({
          initialized: true,
          loading: false,
          isDemoMode: true,
          isAuthenticated: false,
          profile: null,
        });
      }
      return;
    }

    try {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (user) {
        const bundle = await dataRepo.loadUserBundle(user.id, user.email ?? '');
        useProgressStore.getState().hydrate(bundle);
        useUiStore.getState().setTheme(bundle.profile.preferredTheme);
        useUiStore.getState().setSfxEnabled(bundle.profile.sfxEnabled);
        set({
          initialized: true,
          loading: false,
          isDemoMode: false,
          isAuthenticated: true,
          profile: bundle.profile,
        });
      } else {
        set({ initialized: true, loading: false, isDemoMode: false, isAuthenticated: false, profile: null });
      }
    } catch (err) {
      set({
        initialized: true,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to initialize session',
      });
    }
  },

  signInWithEmail: async (email, password) => {
    set({ loading: true, error: null });
    if (!isSupabaseConfigured || !supabase) {
      await get().signInDemo(email);
      return true;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      set({ loading: false, error: error?.message ?? 'Invalid email or password.' });
      return false;
    }
    const bundle = await dataRepo.loadUserBundle(data.user.id, data.user.email ?? email);
    useProgressStore.getState().hydrate(bundle);
    set({ loading: false, isAuthenticated: true, profile: bundle.profile });
    return true;
  },

  signUpWithEmail: async (email, password) => {
    set({ loading: true, error: null });
    if (!isSupabaseConfigured || !supabase) {
      await get().signInDemo(email);
      return true;
    }
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      set({ loading: false, error: error.message });
      return false;
    }
    if (data.user && data.session) {
      const bundle = await dataRepo.loadUserBundle(data.user.id, data.user.email ?? email);
      useProgressStore.getState().hydrate(bundle);
      set({ loading: false, isAuthenticated: true, profile: bundle.profile });
      return true;
    }
    set({
      loading: false,
      error: 'Check your inbox to confirm your email address before signing in.',
    });
    return false;
  },

  signInWithOAuth: async (provider) => {
    set({ loading: true, error: null });
    if (!isSupabaseConfigured || !supabase) {
      await get().signInDemo();
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/hub` },
    });
    if (error) {
      set({ loading: false, error: error.message });
    }
  },

  signInDemo: async (email = 'student@codewithk.dev') => {
    set({ loading: true, error: null });
    try {
      window.localStorage.setItem(DEMO_SESSION_KEY, 'true');
    } catch {
      // ignore
    }
    const bundle = await dataRepo.loadUserBundle('demo-student', email);
    useProgressStore.getState().hydrate(bundle);
    useUiStore.getState().setSfxEnabled(bundle.profile.sfxEnabled);
    set({
      initialized: true,
      loading: false,
      isDemoMode: true,
      isAuthenticated: true,
      profile: bundle.profile,
    });
  },

  updateProfile: async (patch) => {
    const current = get().profile;
    if (!current) return;
    const optimistic: UserProfile = { ...current, ...patch };
    set({ profile: optimistic });
    try {
      const saved = await dataRepo.updateProfile(current.id, { ...patch, email: current.email });
      set({ profile: { ...saved, email: current.email } });
    } catch {
      set({ profile: current });
    }
  },

  syncProfile: (profile) => {
    const current = get().profile;
    set({
      profile: current
        ? { ...current, ...profile, email: profile.email || current.email }
        : profile,
    });
  },

  completeOnboarding: async (displayName, paceMode, preferredView) => {
    const current = get().profile;
    if (!current) return;
    await get().updateProfile({
      displayName,
      preferredView,
      onboardingCompleted: true,
    });
    const plan = {
      trackId: 'scipy',
      paceMode,
      targetDate: null,
      completedDays: useProgressStore.getState().studyPlan.completedDays,
    };
    useProgressStore.getState().setStudyPlan(plan);
    await dataRepo.saveStudyPlan(current.id, plan);
  },

  signOut: async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    try {
      window.localStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // ignore
    }
    useProgressStore.getState().reset();
    set({ isAuthenticated: false, profile: null, error: null });
  },

  clearError: () => set({ error: null }),
}));
