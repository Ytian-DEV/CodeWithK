import type { LessonChapter } from '@/engine/types';

export const CH02_GETTING_STARTED: LessonChapter = {
  id: 'scipy-02',
  trackId: 'scipy',
  order: 2,
  slug: 'getting-started',
  title: 'Getting Started',
  subtitle: 'Importing SciPy submodules reliably, inspecting installed versions, and avoiding namespace errors.',
  estimatedMinutes: 10,
  starterLabCode: `import scipy
from scipy import constants

print("Installed SciPy version:", scipy.__version__)
print("Available names sample:", [n for n in dir(constants) if not n.startswith("_")][:8])`,
  blocks: [
    {
      id: 'ch02-concept',
      type: 'concept',
      title: 'Why Submodules Must Be Imported Explicitly',
      body: [
        'Unlike small single-file libraries, SciPy wraps dozens of compiled C and Fortran extensions. Importing every submodule up front during `import scipy` would slow application startup significantly.',
        'For that reason, SciPy exposes top-level metadata (`scipy.__version__`) immediately while requiring explicit submodule imports such as `from scipy import constants` or `from scipy.optimize import minimize`.',
      ],
      bullets: [
        'Use `from scipy import optimize` to access all optimization functions under `optimize.*`',
        'Use `from scipy.sparse import csr_matrix` when you only need a single class or routine',
        'Check `scipy.__version__` whenever verifying reproducible lab environments',
      ],
    },
    {
      id: 'ch02-refresher',
      type: 'refresher',
      label: 'PYTHON REFRESHER • INTROSPECTION',
      title: 'Inspecting Objects with dir() and __version__',
      body: 'In Python, double-underscore (`dunder`) attributes store module metadata (`__version__`), while `dir(obj)` returns every public and private symbol exposed by an imported module.',
      code: 'import scipy\nprint(scipy.__version__)  # e.g. 1.14.1',
    },
    {
      id: 'ch02-mcq',
      type: 'challenge',
      challenge: {
        id: 'ch02-import-bug-mcq',
        kind: 'mcq',
        eyebrow: 'SPOT THE BUG • MODULE IMPORTS',
        prompt:
          'A clean Python script runs ONLY `import scipy` and immediately executes `print(scipy.optimize)`. Why can this raise an `AttributeError`?',
        options: [
          'SciPy does not automatically attach heavy submodules on bare `import scipy`; you must import `scipy.optimize` or `from scipy import optimize` explicitly',
          '`scipy.optimize` was removed in modern SciPy releases in favor of `scipy.math`',
          '`print()` cannot display module objects in Python 3',
        ],
        correctOptionIndex: 0,
        hints: [
          'Check how SciPy manages startup time across dozens of native extensions.',
          'Bare `import scipy` loads package metadata, not every subpackage.',
          'Importing explicitly via `from scipy import optimize` binds the submodule reliably in every version.',
        ],
        explanation:
          'Submodules in large scientific Python packages are loaded lazily; always import the specific submodule (`from scipy import optimize`) you call.',
        xpReward: 25,
      },
    },
    {
      id: 'ch02-code',
      type: 'challenge',
      challenge: {
        id: 'ch02-version-code',
        kind: 'code',
        eyebrow: 'PYODIDE LAB • SUBMODULE BINDING',
        prompt:
          'Import `scipy` and `scipy.constants`, store the version string in `version_str`, and store `constants.liter` (volume of 1 liter in m³) in `liter_m3`.',
        starterCode: `import scipy
from scipy import constants

version_str = scipy.__version__
liter_m3 = constants.liter

print("SciPy:", version_str, "| 1 liter =", liter_m3, "m^3")`,
        verifyCode: `assert isinstance(version_str, str) and len(version_str) >= 3, "version_str must be scipy.__version__"
assert abs(liter_m3 - 0.001) < 1e-12, f"Expected 0.001 m^3, got {liter_m3}"`,
        hints: [
          'Use `scipy.__version__` (two underscores on each side).',
          'Import constants with `from scipy import constants`.',
          'Read `constants.liter`, which converts 1 liter directly to SI cubic meters (`0.001`).',
        ],
        explanation:
          '`constants.liter` equals `0.001` cubic meters, keeping physical calculations consistently in SI base units.',
        xpReward: 30,
      },
    },
  ],
};
