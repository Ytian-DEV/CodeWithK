import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { theme, toggleTheme } = useUiStore();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      title={`Theme: ${theme === 'dark' ? 'Velvet Obsidian' : 'Silk White'}`}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] text-[var(--cwk-muted)] transition-colors hover:border-[var(--cwk-border-strong)] hover:text-[var(--cwk-ink)] cursor-pointer ${className}`}
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
};
