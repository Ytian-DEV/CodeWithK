import type { LessonChapter } from '@/engine/types';

export const CH09_INTERPOLATION: LessonChapter = {
  id: 'scipy-09',
  trackId: 'scipy',
  order: 9,
  slug: 'interpolation',
  title: 'Interpolation',
  subtitle: 'Estimating values between sampled measurements using interp1d, CubicSpline, UnivariateSpline, and Rbf.',
  estimatedMinutes: 13,
  visualizerId: 'interpolation',
  starterLabCode: `import numpy as np
from scipy.interpolate import interp1d, CubicSpline

xs = np.array([0, 1, 2, 3, 4])
ys = np.array([0.0, 2.0, 1.0, 3.0, 2.0])

lin = interp1d(xs, ys)
cub = CubicSpline(xs, ys)

print("Linear at x=2.5:", round(float(lin(2.5)), 4))
print("CubicSpline at x=2.5:", round(float(cub(2.5)), 4))`,
  blocks: [
    {
      id: 'ch09-concept',
      type: 'concept',
      title: 'Generating Intermediate Points Between Discrete Measurements',
      body: [
        'Sensors and experiments emit discrete `(x, y)` pairs. Interpolation builds a callable function `f(x)` that passes through (or smoothly approximates) those knots so you can query any intermediate `x`.',
        'By default, `interp1d(xs, ys)` connects knots with straight segments (`kind="linear"`), which introduces sharp corners at each sample. `CubicSpline(xs, ys)` matches slopes and curvature smoothly across knots, while `UnivariateSpline` adds a smoothing factor `s` for noisy measurements and `Rbf` interpolates scattered multi-dimensional points.',
      ],
      bullets: [
        '`interp1d(xs, ys)` — Callable piecewise linear interpolator; raises `ValueError` outside `[min(xs), max(xs)]` unless `fill_value="extrapolate"`',
        '`CubicSpline(xs, ys)` — Twice-continuously-differentiable (`C²`) spline avoiding jagged corners',
        '`UnivariateSpline(xs, ys)` — Smoothing spline tolerating measurement noise without strict knot-pinning',
        '`Rbf(xs, ys)` — Radial basis function interpolation for scattered/irregular data',
      ],
    },
    {
      id: 'ch09-viz',
      type: 'visualizer',
      visualizerId: 'interpolation',
      title: 'interp1d Linear vs. CubicSpline Explorer',
    },
    {
      id: 'ch09-formula',
      type: 'formula',
      label: 'DOMAIN RULE • EXTRAPOLATION GUARD',
      expression: 'xs[0] <= x_query <= xs[-1]   (else ValueError unless bounds_error=False)',
      explanation:
        'Because extrapolating outside measured bounds can diverge wildly, `interp1d` blocks out-of-range queries by default.',
    },
    {
      id: 'ch09-mcq',
      type: 'challenge',
      challenge: {
        id: 'ch09-bounds-mcq',
        kind: 'mcq',
        eyebrow: 'CHECK INTUITION • INTERPOLATION BOUNDS',
        prompt:
          'You construct `f = interp1d([0, 1, 2, 3], [0, 2, 4, 6])` with default arguments and call `f(4.5)`. What happens?',
        options: [
          'SciPy raises a ValueError because 4.5 lies outside the interpolation range [0, 3]',
          'SciPy automatically extrapolates linearly to 9.0 without warning',
          'SciPy clamps the output silently to 6.0',
        ],
        correctOptionIndex: 0,
        hints: [
          'Interpolation estimates *between* known bounds (`[0, 3]`), not outside them.',
          'SciPy defaults `bounds_error=True` on `interp1d` for safety.',
          'Unless you explicitly pass `fill_value="extrapolate"`, querying `4.5` raises `ValueError`.',
        ],
        explanation:
          '`interp1d` enforces `bounds_error=True` by default, raising `ValueError` whenever a query point falls outside `[min(x), max(x)]`.',
        xpReward: 25,
      },
    },
    {
      id: 'ch09-code',
      type: 'challenge',
      challenge: {
        id: 'ch09-interp1d-code',
        kind: 'code',
        eyebrow: 'PYODIDE LAB • PIECEWISE & SPLINE EVALUATION',
        prompt:
          'Build `lin = interp1d(xs, ys)` over `xs = np.arange(5)` and `ys = 2 * xs + 1`, then store `lin(2.5)` as a float in `mid_val`.',
        starterCode: `import numpy as np
from scipy.interpolate import interp1d

xs = np.arange(5)
ys = 2 * xs + 1

lin = interp1d(xs, ys)
mid_val = float(lin(2.5))
print("Interpolated at x=2.5:", mid_val)`,
        verifyCode: `assert 'mid_val' in globals(), "Define mid_val"
assert abs(mid_val - 6.0) < 1e-9, f"Expected 2*2.5+1 = 6.0, got {mid_val}"`,
        hints: [
          'At `x=2`, `y=5`; at `x=3`, `y=7`. Halfway at `x=2.5` should equal `6.0`.',
          'Construct `lin = interp1d(xs, ys)` and call `lin(2.5)`.',
          'Convert the 0-D NumPy result via `float(lin(2.5))`.',
        ],
        explanation:
          'Because the sampled function `2x + 1` is linear, piecewise `interp1d` reproduces intermediate points (`6.0`) with zero error.',
        xpReward: 35,
      },
    },
  ],
};
