import type { LessonChapter } from '@/engine/types';

export const CH08_MATLAB_ARRAYS: LessonChapter = {
  id: 'scipy-08',
  trackId: 'scipy',
  order: 8,
  slug: 'matlab-arrays',
  title: 'Matlab Arrays',
  subtitle: 'Interoperating with MATLAB `.mat` binary archives using scipy.io.savemat and loadmat.',
  estimatedMinutes: 9,
  starterLabCode: `import io
import numpy as np
from scipy import io as sp_io

buf = io.BytesIO()
arr = np.arange(10)
sp_io.savemat(buf, {'vec': arr})

buf.seek(0)
raw = sp_io.loadmat(buf)
buf.seek(0)
squeezed = sp_io.loadmat(buf, squeeze_me=True)

print("Default loadmat shape:", raw['vec'].shape)
print("With squeeze_me=True:", squeezed['vec'].shape)`,
  blocks: [
    {
      id: 'ch08-concept',
      type: 'concept',
      title: 'Reading & Writing MATLAB `.mat` Workspaces Cleanly',
      body: [
        'Engineering datasets and academic benchmarks frequently ship as MATLAB `.mat` files. `scipy.io.savemat()` serializes a Python dictionary `{name: ndarray}` into `.mat` format, and `scipy.io.loadmat()` parses it back.',
        'One classic gotcha: MATLAB represents every vector internally as a 2D matrix (`1 × N`). Without `squeeze_me=True`, a saved 1D NumPy vector `(10,)` comes back shaped `(1, 10)` instead of `(10,)`.',
      ],
      bullets: [
        '`io.savemat(file_or_bytesio, {"vec": arr})` — Exports dictionary variables under their `.mat` keys',
        '`io.loadmat(file_or_bytesio)` — Returns a dict including metadata keys `__header__`, `__version__`, `__globals__`',
        '`squeeze_me=True` — Collapses length-1 singleton dimensions back into natural 1D NumPy arrays',
      ],
    },
    {
      id: 'ch08-refresher',
      type: 'refresher',
      label: 'PYTHON REFRESHER • SQUEEZING DIMENSIONS',
      title: 'Why Shape (1, 10) Breaks Downstream 1D Indexing',
      body: 'If `raw["vec"]` has shape `(1, 10)`, iterating `for x in raw["vec"]:` yields a single 10-element row array instead of 10 scalars. Passing `squeeze_me=True` to `loadmat()` restores shape `(10,)` automatically.',
      code: "data = sp_io.loadmat(buf, squeeze_me=True)\ndata['vec'].shape  # (10,)",
    },
    {
      id: 'ch08-mcq',
      type: 'challenge',
      challenge: {
        id: 'ch08-squeeze-me-mcq',
        kind: 'mcq',
        eyebrow: 'CHECK INTUITION • SHAPE INFLATION',
        prompt:
          'You save `np.array([1, 2, 3, 4])` (shape `(4,)`) via `scipy.io.savemat`. Calling `loadmat(..., squeeze_me=False)["vec"].shape` returns `(1, 4)`. What parameter restores the original 1D shape `(4,)`?',
        options: [
          'flatten=True',
          'squeeze_me=True',
          'one_dim=True',
        ],
        correctOptionIndex: 1,
        hints: [
          'MATLAB treats 1D arrays as `1 x N` 2D matrices.',
          'Look for the `loadmat` flag named after NumPy `squeeze` (removing length-1 axes).',
          '`loadmat(file, squeeze_me=True)` strips singleton dimensions of size `1`.',
        ],
        explanation:
          '`squeeze_me=True` instructs `scipy.io.loadmat` to squeeze out singleton unit dimensions introduced by MATLAB’s 2D matrix model.',
        xpReward: 25,
      },
    },
    {
      id: 'ch08-code',
      type: 'challenge',
      challenge: {
        id: 'ch08-roundtrip-code',
        kind: 'code',
        eyebrow: 'PYODIDE LAB • IN-MEMORY .MAT ROUND-TRIP',
        prompt:
          'Serialize `{"scores": np.array([10, 20, 30])}` into `buf = io.BytesIO()`, rewind `buf.seek(0)`, and load it back with `squeeze_me=True`. Store `loaded["scores"]` in `restored`.',
        starterCode: `import io
import numpy as np
from scipy import io as sp_io

buf = io.BytesIO()
sp_io.savemat(buf, {'scores': np.array([10, 20, 30])})
buf.seek(0)

loaded = sp_io.loadmat(buf, squeeze_me=True)
restored = loaded['scores']
print("Restored shape:", restored.shape, "| values:", restored)`,
        verifyCode: `import numpy as _np
assert restored.shape == (3,), f"Expected 1D shape (3,), got {restored.shape}"
assert _np.array_equal(restored, _np.array([10, 20, 30])), f"Unexpected values: {restored}"`,
        hints: [
          'Write with `sp_io.savemat(buf, {"scores": ...})` and always reset `buf.seek(0)` before reading.',
          'Pass `squeeze_me=True` inside `sp_io.loadmat(buf, squeeze_me=True)`.',
          'Verify `restored.shape == (3,)` (not `(1, 3)`).',
        ],
        explanation:
          'Using `io.BytesIO()` with `savemat`/`loadmat(..., squeeze_me=True)` works completely in memory without needing filesystem writes.',
        xpReward: 35,
      },
    },
  ],
};
