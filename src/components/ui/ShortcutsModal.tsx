import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';

const SHORTCUTS = [
  { keys: '?', desc: 'Toggle Keyboard Shortcuts' },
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
      onClick={() => setShortcutsOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#22202B] bg-[#111015] p-6 text-[#F8F7FA]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#9B96A8]">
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#22202B] bg-[#191720] text-[#9B96A8] hover:text-[#F8F7FA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="divide-y divide-[#22202B] rounded-xl border border-[#22202B] bg-[#09080C]">
          {SHORTCUTS.map((item) => (
            <div key={item.keys} className="flex items-center justify-between px-4 py-3 text-[13px]">
              <span className="text-[#9B96A8]">{item.desc}</span>
              <kbd className="rounded-md border border-[#322F3D] bg-[#191720] px-2 py-0.5 font-mono text-[11px] text-[#F6A9C6]">
                {item.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
