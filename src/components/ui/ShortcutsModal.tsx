import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';

const SHORTCUTS = [
  { keys: '?', desc: 'Toggle Keyboard Shortcuts' },
  { keys: 'Ctrl / ⌘ + K', desc: 'Search courses on Dashboard' },
  { keys: 'Ctrl / ⌘ + Enter', desc: 'Run Python in Pyodide Studio' },
  { keys: '← / →', desc: 'Previous / Next card in Deck Mode' },
  { keys: '1 / 2 / 3', desc: 'Switch Guide / Deck / Split Studio' },
  { keys: 'H', desc: 'Reveal next hint tier' },
  { keys: 'B', desc: 'Bookmark current chapter' },
  { keys: 'M', desc: 'Mute or unmute micro-SFX' },
];

export const ShortcutsModal: React.FC = () => {
  const { shortcutsOpen, setShortcutsOpen, toggleSfx } = useUiStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape' && shortcutsOpen) {
        setShortcutsOpen(false);
        return;
      }
      if (isInput) return;

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(!shortcutsOpen);
      } else if (e.key.toLowerCase() === 'm' && !e.metaKey && !e.ctrlKey) {
        toggleSfx();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcutsOpen, setShortcutsOpen, toggleSfx]);

  if (!shortcutsOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
      onClick={() => setShortcutsOpen(false)}
    >
      <div
        style={{ boxShadow: 'var(--cwk-card-shadow)' }}
        className="w-full max-w-md rounded-[24px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 text-[var(--cwk-ink)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-accent-ink)]">
              Workspace Controls
            </p>
            <h2 id="shortcuts-title" className="font-display text-xl font-bold">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShortcutsOpen(false)}
            aria-label="Close shortcuts dialog"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-bg)] text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="divide-y divide-[var(--cwk-border)] rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)]">
          {SHORTCUTS.map((item) => (
            <div key={item.keys} className="flex items-center justify-between px-4 py-3 text-[13px]">
              <span className="text-[var(--cwk-muted)]">{item.desc}</span>
              <kbd className="rounded-full border border-[var(--cwk-border-strong)] bg-[var(--cwk-surface)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--cwk-accent-ink)]">
                {item.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
