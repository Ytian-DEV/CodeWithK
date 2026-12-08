import type { LessonChapter } from '@/engine/types';

export const CH04_OPTIMIZERS: LessonChapter = {
  id: 'scipy-04',
  trackId: 'scipy',
  order: 4,
  slug: 'optimizers',
  title: 'SciPy Optimizers',
  subtitle: 'Root finding with optimize.root() and local vs. global minimization with minimize().',
  estimatedMinutes: 14,
  visualizerId: 'optimizer',
  starterLabCode: `import numpy as np
from scipy.optimize import minimize

def eqn(x):
    return x**2 + 10 * np.sin(x)

mymin = minimize(eqn, x0=-2.4, method='BFGS')
print(f"x*: {mymin.x[0]:.4f}, f(x*): {mymin.fun:.4f}, nit: {mymin.nit}")`,
  blocks: [
    {
      id: 'ch04-concept',
      type: 'concept',
      title: 'Finding Roots vs. Walking Downhill to Minima',
      body: [
        'Optimization solves two fundamental questions: where does an equation cross zero (`root`), and where does a cost curve reach its lowest valley (`minimize`)?',
        'Instead of grid-searching thousands of points, `scipy.optimize` inspects local slope (gradient) and curvature (Hessian approximation) to step downhill rapidly. Because local solvers only see the slope beneath their feet, starting on the wrong side of a hill can settle into a higher local trap.',
      ],
      bullets: [
        '`root(fun, x0)` — Solves `fun(x) == 0`; e.g., finding where `x + cos(x) = 0`',
        '`minimize(fun, x0, method="BFGS")` — Smooth quasi-Newton descent using approximated curvature',
        '`minimize(fun, x0, method="Nelder-Mead")` — Derivative-free simplex search when gradients are unavailable or noisy',
      ],
    },
    {
      id: 'ch04-refresher',
      type: 'refresher',
      label: 'PYTHON REFRESHER • CALLABLES VS VALUES',
      title: 'Pass the Function Object, Not Its Return Value',
      body: 'Always pass `eqn` (no parentheses) or `lambda x: ...` to `root()` and `minimize()`. Writing `root(eqn(0), 0)` evaluates `eqn(0)` into a single float before SciPy even runs, triggering a `TypeError` because a float cannot be called repeatedly.',
      code: 'myroot = root(eqn, 0)     # Correct: passes callable\n# root(eqn(0), 0)        # Bug: passes float',
    },
    {
      id: 'ch04-viz',
      type: 'visualizer',
      visualizerId: 'optimizer',
      title: '2D Curve Minimum Finder (BFGS / Nelder-Mead / Root)',
    },
    {
      id: 'ch04-predict-mcq',
      type: 'challenge',
      challenge: {
        id: 'ch04-local-basin-mcq',
        kind: 'mcq',
        eyebrow: 'CHECK INTUITION • PREDICT BEHAVIOR',
        prompt:
          'On `f(x) = x² + 10·sin(x)`, why can starting BFGS at `x0 = +3.5` land in a worse (higher) minimum than starting at `x0 = -2.4`?',
        options: [
          'BFGS only follows local slope and settles in the nearest valley rather than jumping over hills',
          'SciPy aborts after 3 iterations whenever `x0` is positive',
          'minimize() only supports strictly convex functions and ignores sin(x)',
        ],
        correctOptionIndex: 0,
        hints: [
          'Compare `f(x)` near `x = +3.8` versus near `x = -1.3` in the interactive plot above.',
          'Notice there is an upward hill separating the positive basin from the deeper negative basin.',
          'Quasi-Newton methods like BFGS descend locally; once gradient reaches zero inside a valley, the solver stops.',
        ],
        explanation:
          'Local gradient-based solvers cannot cross an uphill barrier once inside a basin—starting at `+3.5` traps BFGS near `x ≈ +3.837` instead of the global minimum at `-1.306`.',
        xpReward: 30,
      },
    },
    {
      id: 'ch04-bug-mcq',
      type: 'challenge',
      challenge: {
        id: 'ch04-root-typeerror-mcq',
        kind: 'mcq',
        eyebrow: 'SPOT THE BUG • +30 XP',
        prompt: 'Which line causes `scipy.optimize.root()` to fail with a `TypeError`?',
        codeSnippet: `1  from scipy.optimize import root
2  from math import cos
3  def eqn(x): return x + cos(x)
4  myroot = root(eqn(0), 0)`,
        options: [
          'Line 1 — root must be imported directly from scipy instead of scipy.optimize',
          'Line 2 — cos from math always returns a complex scalar',
          'Line 4 — passing eqn(0) passes a float instead of the function eqn',
          'Line 4 — initial guess 0 must always be a 2-element list [0, 0]',
        ],
        correctOptionIndex: 2,
        hints: [
          'Look closely at the first argument passed into `root(...)`.',
          'What Python type does `eqn(0)` evaluate to before `root` starts?',
          '`eqn(0)` returns `1.0` (a float), whereas `root` needs the callable `eqn` so it can probe different `x` values.',
        ],
        explanation:
          'SciPy needs the callable function object `eqn` so its solver can evaluate `eqn(x)` across iterations; `eqn(0)` prematurely passes a float.',
        xpReward: 30,
      },
    },
    {
      id: 'ch04-code',
      type: 'challenge',
      challenge: {
        id: 'ch04-bfgs-global-code',
        kind: 'code',
        eyebrow: 'PYODIDE LAB • GLOBAL BASIN CONVERGENCE',
        prompt:
          'Use `scipy.optimize.minimize` with `method="BFGS"` and starting guess `x0 = -2.4` to find the global minimum of `x**2 + 10 * np.sin(x)`. Store the solved x-coordinate in `best_x`.',
        starterCode: `import numpy as np
from scipy.optimize import minimize

def eqn(x):
    return x**2 + 10 * np.sin(x)

res = minimize(eqn, x0=-2.4, method='BFGS')
best_x = float(res.x[0])
print(f"best_x = {best_x:.4f}, f(best_x) = {res.fun:.4f}")`,
        verifyCode: `assert 'best_x' in globals(), "Define best_x"
assert abs(best_x - (-1.30644)) < 1e-2, f"Expected global minimum near -1.306, got {best_x}"`,
        hints: [
          'Use `np.sin(x)` inside `eqn(x)` so NumPy arrays and scalars both work.',
          'Call `minimize(eqn, x0=-2.4, method="BFGS")` so descent starts in the deep left basin.',
          'Extract the scalar coordinate via `best_x = float(res.x[0])`.',
        ],
        explanation:
          'Starting BFGS inside the left basin converges in a handful of iterations to `x* ≈ -1.3064` with `f(x*) ≈ -7.9458`.',
        xpReward: 40,
      },
    },
  ],
};
