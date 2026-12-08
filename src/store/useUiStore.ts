import { create } from 'zustand';
import type { ThemeId } from '@/styles/themeRegistry';

interface UiState {
  theme: ThemeId;
  sfxEnabled: boolean;
  shortcutsOpen: boolean;
  authModalOpen: boolean;
  authModalMode: 'signin' | 'signup';
  setTheme: (theme: ThemeId) => void;
  toggleTheme: () => void;
  setSfxEnabled: (enabled: boolean) => void;
  toggleSfx: () => void;
  setShortcutsOpen: (open: boolean) => void;
  openAuthModal: (mode?: 'signin' | 'signup') => void;
  closeAuthModal: () => void;
}

function getInitialTheme(): ThemeId {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem('cwk:theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

function applyThemeToDom(theme: ThemeId) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem('cwk:theme', theme);
    } catch {
      // ignore
    }
  }
}

const initialTheme = getInitialTheme();
applyThemeToDom(initialTheme);

export const useUiStore = create<UiState>((set) => ({
  theme: initialTheme,
  sfxEnabled: true,
  shortcutsOpen: false,
  authModalOpen: false,
  authModalMode: 'signup',
  setTheme: (theme) => {
    applyThemeToDom(theme);
    set({ theme });
  },
  toggleTheme: () =>
    set((state) => {
      const next: ThemeId = state.theme === 'dark' ? 'light' : 'dark';
      applyThemeToDom(next);
      return { theme: next };
    }),
  setSfxEnabled: (sfxEnabled) => set({ sfxEnabled }),
  toggleSfx: () => set((state) => ({ sfxEnabled: !state.sfxEnabled })),
  setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),
  openAuthModal: (mode = 'signup') => set({ authModalOpen: true, authModalMode: mode }),
  closeAuthModal: () => set({ authModalOpen: false }),
}));
