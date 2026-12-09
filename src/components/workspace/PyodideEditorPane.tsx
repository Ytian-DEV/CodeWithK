import React, { useEffect, useState } from 'react';
import {
  pyodideRunner,
  type PyodideRunOutput,
  type PyodideStatus,
} from '@/engine/pyodideRunner';
import { sfx } from '@/lib/sfx';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useUiStore } from '@/store/useUiStore';

interface PyodideEditorPaneProps {
  initialCode: string;
  verifyCode?: string;
  onVerificationResult?: (passed: boolean) => void;
  title?: string;
  heightClass?: string;
}

const STATUS_META: Record<PyodideStatus, { label: string; dotClass: string; textClass: string }> = {
  idle: {
    label: 'Pyodide Idle • Loads on first run',
    dotClass: 'bg-[#676275]',
    textClass: 'text-[#9B96A8]',
  },
  'loading-runtime': {
    label: 'Loading Pyodide WASM…',
    dotClass: 'bg-[#FBBF24] animate-pulse',
    textClass: 'text-[#FBBF24]',
  },
  'loading-packages': {
    label: 'Loading NumPy & SciPy…',
    dotClass: 'bg-[#7DD3FC] animate-pulse',
    textClass: 'text-[#7DD3FC]',
  },
  ready: {
    label: 'Pyodide Ready • 10s timeout',
    dotClass: 'bg-[#34D399]',
    textClass: 'text-[#34D399]',
  },
  running: {
    label: 'Executing Python…',
    dotClass: 'bg-[#EE8BA3] animate-pulse',
    textClass: 'text-[#EE8BA3]',
  },
  error: {
    label: 'Runtime Error',
    dotClass: 'bg-[#FB7185]',
    textClass: 'text-[#FB7185]',
  },
};

export const PyodideEditorPane: React.FC<PyodideEditorPaneProps> = ({
  initialCode,
  verifyCode,
  onVerificationResult,
  title,
  heightClass = 'min-h-[210px]',
}) => {
  const [code, setCode] = useState(initialCode);
  const [status, setStatus] = useState<PyodideStatus>(() => pyodideRunner.getStatus());
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<PyodideRunOutput | null>(null);

  const profile = useAuthStore((s) => s.profile);
  const recordPyodideRun = useProgressStore((s) => s.recordPyodideRun);
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);

  useEffect(() => {
    setCode(initialCode);
    setOutput(null);
  }, [initialCode]);

  useEffect(() => pyodideRunner.subscribeStatus(setStatus), []);

  const handleRun = async () => {
    if (running) return;
    setRunning(true);
    const res = await pyodideRunner.run(code, verifyCode);
    setOutput(res);
    setRunning(false);

    if (profile?.id) {
      await recordPyodideRun(profile.id);
    }

    if (verifyCode && res.verificationPassed !== undefined && onVerificationResult) {
      onVerificationResult(res.verificationPassed);
      if (res.verificationPassed) {
        sfx.success(sfxEnabled);
      } else {
        sfx.error(sfxEnabled);
      }
    } else if (!res.ok) {
      sfx.error(sfxEnabled);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleRun();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + '    ' + code.slice(end);
      setCode(next);
      window.requestAnimationFrame(() => {
        target.selectionStart = start + 4;
        target.selectionEnd = start + 4;
      });
    }
  };

  const meta = STATUS_META[status];

  return (
    <div className="cwk-refracted-glass rounded-[26px] p-2.5 sm:p-3">
      <div className="flex flex-col gap-3 rounded-[18px] border border-[#2B2838] bg-[#141219] p-4 text-[#F8F7FA] shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
            <span className={meta.textClass}>{title ?? meta.label}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCode(initialCode);
                setOutput(null);
              }}
              className="cursor-pointer rounded-full border border-[#2B2838] bg-[#1D1A26] px-3.5 py-1.5 text-xs font-semibold text-[#A39EB2] transition-colors hover:text-[#F8F7FA]"
            >
              Reset
            </button>
            <button
              type="button"
              disabled={running}
              onClick={() => void handleRun()}
              className="cursor-pointer rounded-full bg-[var(--cwk-accent)] px-4 py-1.5 text-xs font-semibold text-[var(--cwk-on-accent)] shadow-[0_8px_20px_-6px_rgba(217,103,127,0.45)] transition-all hover:brightness-95 disabled:opacity-50"
            >
              {running ? 'Running…' : verifyCode ? 'Run & Check' : 'Run Ctrl+Enter'}
            </button>
          </div>
        </div>

      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        aria-label="Python editor"
        className={`w-full resize-y rounded-[12px] border border-[#22202B] bg-[#0B0A0F] p-3.5 font-mono text-xs leading-5 text-[#F8F7FA] focus:border-[#EE8BA3] focus:outline-none ${heightClass}`}
      />

      <div
        aria-live="polite"
        className="rounded-[10px] border border-[#22202B] bg-[#0B0A0F] px-3.5 py-3 font-mono text-xs"
      >
        <div className="mb-1.5 flex items-center justify-between text-[11px] uppercase tracking-wider text-[#676275]">
          <span>{output?.stderr ? 'STDERR' : 'STDOUT'}</span>
          {output && (
            <span className={output.ok ? 'text-[#34D399]' : 'text-[#FB7185]'}>
              {output.timedOut
                ? 'Timed out (10s)'
                : output.ok
                  ? `Completed in ${output.durationMs}ms`
                  : `Failed (${output.durationMs}ms)`}
            </span>
          )}
        </div>

        {!output ? (
          <p className="text-[#676275]">Press Run (Ctrl/⌘ + Enter) to execute real Python.</p>
        ) : (
          <div className="space-y-1.5 whitespace-pre-wrap break-words">
            {output.stdout && <div className="text-[#34D399]">{output.stdout}</div>}
            {output.stderr && <div className="text-[#FB7185]">{output.stderr}</div>}
            {!output.stdout && !output.stderr && output.ok && (
              <div className="text-[#9B96A8]">Execution finished with no output.</div>
            )}
            {output.verificationPassed === true && (
              <div className="mt-2 rounded-[6px] border border-[#1F5C46] bg-[#0E261E] px-2.5 py-1.5 text-[#D1FAE5]">
                Assertion passed — challenge verified.
              </div>
            )}
            {output.verificationPassed === false && (
              <div className="mt-2 rounded-[6px] border border-[#6E3021] bg-[#2B1712] px-2.5 py-1.5 text-[#FFEDD5]">
                {output.verificationError ?? 'Verification assertion did not pass yet.'}
              </div>
            )}
          </div>
        )}
      </div>
      </div>
    </div>
  );
};
