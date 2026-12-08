import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';
import { sfx } from '@/lib/sfx';

interface SfxToggleProps {
  className?: string;
}

export const SfxToggle: React.FC<SfxToggleProps> = ({ className = '' }) => {
  const { sfxEnabled, toggleSfx } = useUiStore();

  return (
    <button
      type="button"
      onClick={() => {
        const next = !sfxEnabled;
        toggleSfx();
        if (next) sfx.success(true);
      }}
      aria-label={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
      title={sfxEnabled ? 'Micro-SFX On' : 'Micro-SFX Muted'}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] text-[var(--cwk-muted)] transition-colors hover:border-[var(--cwk-border-strong)] hover:text-[var(--cwk-ink)] cursor-pointer ${className}`}
    >
      {sfxEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
    </button>
  );
};
