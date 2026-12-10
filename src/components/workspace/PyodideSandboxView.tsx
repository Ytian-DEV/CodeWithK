import React, { useState } from 'react';
import { PyodideEditorPane } from './PyodideEditorPane';

const SANDBOX_PRESETS: { id: string; label: string; code: string }[] = [
  {
    id: 'optimizers',
    label: 'BFGS Minimize',
    code: `import numpy as np
from scipy.optimize import minimize

def objective(x):
    return x**2 + 10 * np.sin(x)

res = minimize(objective, x0=-2.4, method='BFGS')
print(f"x* = {res.x[0]:.4f}, f(x*) = {res.fun:.4f}, steps = {res.nit}")`,
  },
  {
    id: 'sparse',
    label: 'Sparse CSR',
    code: `import numpy as np
from scipy.sparse import csr_matrix

arr = np.array([[0, 0, 0], [0, 0, 1], [1, 0, 2]])
mat = csr_matrix(arr)
print("data:", mat.data)
print("indices:", mat.indices)
print("indptr:", mat.indptr)`,
  },
  {
    id: 'constants',
    label: 'Constants SI',
    code: `from scipy import constants

print("Speed of light (m/s):", constants.c)
print("Planck h (J*s):", constants.h)
print("1 GiB in bytes:", constants.gibi)
print("1 atm in Pa:", constants.atm)`,
  },
  {
    id: 'blank',
    label: 'Blank',
    code: `import numpy as np
import scipy

print("SciPy ready:", scipy.__version__)`,
  },
];

export const PyodideSandboxView: React.FC = () => {
  const [presetId, setPresetId] = useState('optimizers');
  const activePreset = SANDBOX_PRESETS.find((p) => p.id === presetId) ?? SANDBOX_PRESETS[0];

  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-5 py-2">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--cwk-border)] pb-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--cwk-ink)]">
            Pyodide Python &amp; SciPy Lab
          </h1>
          <p className="mt-1 text-sm text-[var(--cwk-muted)]">
            Interactive browser-native WebAssembly runtime with NumPy and SciPy preloaded.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-bg)] p-1 shadow-2xs">
          {SANDBOX_PRESETS.map((preset) => {
            const active = presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setPresetId(preset.id)}
                style={active ? { boxShadow: 'var(--cwk-pill-active-shadow)' } : undefined}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs transition-all ${
                  active
                    ? 'bg-[var(--cwk-pill-active-bg)] font-semibold text-[var(--cwk-pill-active-ink)]'
                    : 'font-medium text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <PyodideEditorPane
        key={activePreset.id}
        initialCode={activePreset.code}
        heightClass="min-h-[320px]"
      />
    </div>
  );
};
