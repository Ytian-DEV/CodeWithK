import type { LessonChapter } from '@/engine/types';

export const CH01_INTRO: LessonChapter = {
  id: 'scipy-01',
  trackId: 'scipy',
  order: 1,
  slug: 'intro',
  title: 'SciPy Intro',
  subtitle: 'What SciPy adds on top of NumPy, and how its specialized submodules fit together.',
  estimatedMinutes: 8,
  starterLabCode: `import numpy as np
import scipy
from scipy import constants, optimize

print("NumPy:", np.__version__)
print("SciPy:", scipy.__version__)
print("Speed of light (m/s):", constants.c)
res = optimize.root(lambda x: x**2 - 9, x0=2.0)
print("Root near 2:", round(float(res.x[0]), 4))`,
  blocks: [
    {
      id: 'ch01-concept',
      type: 'concept',
      title: 'NumPy Holds the Arrays; SciPy Solves the Math',
      body: [
        'NumPy gives Python fast contiguous N-dimensional arrays (`ndarray`) and element-wise vector operations. SciPy sits directly on top of NumPy and provides battle-tested numerical algorithms compiled in C, C++, and Fortran.',
        'Rather than importing one giant namespace, SciPy organizes algorithms into focused submodules—one per branch of scientific computing.',
      ],
      bullets: [
        'scipy.constants — Exact SI, CODATA physical constants, metric and binary prefixes',
        'scipy.optimize — Root finding, BFGS/Nelder-Mead minimization, linear/curve fitting',
        'scipy.sparse & csgraph — CSR/CSC memory-efficient matrices and shortest-path graph algorithms',
        'scipy.spatial, interpolate & stats — KD-trees, splines, and parametric significance tests',
      ],
    },
    {
      id: 'ch01-refresher',
      type: 'refresher',
      label: 'PYTHON REFRESHER • MODULES & ALIASES',
      title: 'Explicit Submodule Imports',
      body: 'SciPy intentionally lazy-loads most submodules. In practice, you import the exact submodule you need (`from scipy import constants`) instead of calling `scipy.constants` right after `import scipy`.',
      code: 'from scipy import constants\nprint(constants.pi)',
    },
    {
      id: 'ch01-mcq',
      type: 'challenge',
      challenge: {
        id: 'ch01-architecture-mcq',
        kind: 'mcq',
        eyebrow: 'CHECK INTUITION • ECOSYSTEM ROLE',
        prompt:
          'You already have a 2D NumPy adjacency array of road distances and need the shortest weighted path between nodes. Which library builds directly on NumPy to compute this?',
        options: [
          'SciPy (scipy.sparse.csgraph.dijkstra), because SciPy implements domain-specific numerical and graph algorithms on top of NumPy arrays',
          'Python standard library math module, which operates natively on multidimensional NumPy matrices',
          'JSON serializer, because shortest-path computation requires converting arrays to strings first',
        ],
        correctOptionIndex: 0,
        hints: [
          'Think about the split of responsibilities: data containers vs. numerical algorithms.',
          'NumPy stores arrays; SciPy adds optimization, sparse linear algebra, interpolation, and graph routines.',
          'SciPy includes `scipy.sparse.csgraph` specifically for sparse graph shortest-path solvers built directly over NumPy/SciPy arrays.',
        ],
        explanation:
          'SciPy consumes NumPy ndarrays and extends them with high-performance numerical, statistical, and graph algorithms such as `scipy.sparse.csgraph.dijkstra`.',
        xpReward: 25,
      },
    },
    {
      id: 'ch01-code',
      type: 'challenge',
      challenge: {
        id: 'ch01-verify-root-code',
        kind: 'code',
        eyebrow: 'PYODIDE LAB • FIRST COMPUTATION',
        prompt:
          'Assign `solution` to the positive root of `x**2 - 16 = 0` using `scipy.optimize.root` starting at `x0 = 2.0`, then print or inspect it.',
        starterCode: `from scipy.optimize import root

def eqn(x):
    return x**2 - 16

res = root(eqn, 2.0)
solution = float(res.x[0])
print("Root:", round(solution, 4))`,
        verifyCode: `assert 'solution' in globals(), "Define a variable named solution"
assert abs(solution - 4.0) < 1e-6, f"Expected root ~4.0, got {solution}"`,
        hints: [
          'Define `eqn(x)` returning `x**2 - 16` and pass the function object itself to `root(eqn, 2.0)`.',
          '`root(eqn, 2.0)` returns a Result object whose solution array is `res.x`.',
          'Extract the scalar float via `solution = float(res.x[0])`. Starting at positive `2.0` converges cleanly to `4.0`.',
        ],
        explanation:
          '`scipy.optimize.root` returns an `OptimizeResult` where `.x` holds the NumPy array of solved coordinates.',
        xpReward: 35,
      },
    },
  ],
};
