import type { LessonChapter } from '@/engine/types';

export const CH11_USER_GUIDE: LessonChapter = {
  id: 'scipy-11',
  trackId: 'scipy',
  order: 11,
  slug: 'user-guide',
  title: 'SciPy User Guide',
  subtitle:
    'Core modules from the SciPy Tutorial & lecture notebook: Bessel special functions, quad/dblquad integration, odeint ODEs, linear algebra, and 3-wave DFT decomposition.',
  estimatedMinutes: 25,
  starterLabCode: `import numpy as np
from scipy import special, integrate, linalg, fft, signal

# 1. Special & Bessel functions
print("J_0(0):", special.jn(0, 0.0), "Y_0(1):", round(float(special.yn(0, 1.0)), 6))
print("Gamma(5):", special.gamma(5), "C(5,2):", special.comb(5, 2, exact=True))

# 2. Definite integration (f(x) = 2x on [0, 6])
val, abserr = integrate.quad(lambda x: 2 * x, 0, 6)
print("Integral 2x [0,6]:", val, "abs err:", f"{abserr:.2e}")

# 3. ODE Integration via odeint (dy/dt = 2*t*3 + 2*t = 8t -> y(t) = 4t^2)
t_ode = np.arange(0, 6, 1)
y_t = integrate.odeint(lambda y, t: 2 * t * 3 + 2 * t, 0, t_ode)
print("odeint y(t):", np.round(y_t[:, 0], 1).tolist())

# 4. Composite 3-frequency signal DFT decomposition (sr = 100 Hz)
sr = 100
ts = 1.0 / sr
t = np.arange(0, 1, ts)
x4 = (
    3 * np.sin(2 * np.pi * 1 * t)
    + np.sin(2 * np.pi * 4 * t)
    + 0.5 * np.sin(2 * np.pi * 7 * t)
)
mag = np.abs(fft.rfft(x4))
freqs = fft.rfftfreq(len(t), d=ts)
peaks, _ = signal.find_peaks(mag, height=15)
print("Detected peak Hz:", [float(freqs[p]) for p in peaks])`,
  blocks: [
    // =========================================================================
    // SECTION 1: scipy.special & Bessel Functions
    // =========================================================================
    {
      id: 'ch11-sec1-special',
      type: 'concept',
      title: 'Section 1 — Special & Bessel Functions (scipy.special)',
      body: [
        'The official SciPy User Guide introduces `scipy.special` as the foundation for transcendental and combinatorial mathematics across physics, acoustics, optics, and statistics.',
        'Alongside `gamma`, `erf`, and `comb`, engineering notebooks frequently rely on Bessel functions of the first kind (`jn(n, x)`) and second kind (`yn(n, x)`), plus their roots (`jn_zeros`, `yn_zeros`) for cylindrical wave modes and drumhead vibrations.',
      ],
      bullets: [
        'special.jn(n, x) & special.yn(n, x) evaluate order-n Bessel functions of the 1st & 2nd kind',
        'special.jn_zeros(n, nt) & yn_zeros(n, nt) return the first nt positive zeros',
        'special.gamma(n) evaluates Gamma(n) = (n - 1)! for positive integers (gamma(5) == 24.0)',
        'special.comb(n, k, exact=True) computes exact integer combinations C(n, k)',
      ],
    },
    {
      id: 'ch11-sec1-code',
      type: 'code',
      title: 'Lecture Reference — Bessel Functions (jn, yn) & Special Ufuncs',
      code: `import numpy as np
from scipy.special import jn, yn, jn_zeros, yn_zeros, gamma, comb

n = 0  # Bessel order
print(n, 0.0, jn(n, 0.0))           # 0 0.0 1.0
print(n, 1.0, round(yn(n, 1.0), 6)) # 0 1.0 0.088257
print("First 2 zeros of J_0:", np.round(jn_zeros(0, 2), 4))
print("gamma(5):", gamma(5), "comb(5,2):", comb(5, 2, exact=True))`,
      caption: 'Combines lecture Bessel workflow (`jn`, `yn`) with official User Guide ufuncs.',
    },
    {
      id: 'ch11-special-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-special-trace',
        kind: 'trace',
        eyebrow: 'SECTION 1 EXERCISE • OUTPUT TRACING',
        prompt: 'Trace this `scipy.special` snippet and enter the exact printed STDOUT lines:',
        codeSnippet: `from scipy import special

print(round(float(special.gamma(5)), 1))
print(special.comb(5, 2, exact=True))`,
        expectedOutputs: ['24.0\n10', '24\n10'],
        tracePlaceholder: 'Line 1\nLine 2',
        hints: [
          'For positive integers n, Gamma(n) = (n - 1)!, so Gamma(5) = 4!.',
          'comb(5, 2, exact=True) computes 5! / (2! * 3!) as an exact Python integer.',
          'Line 1 prints 24.0 and Line 2 prints 10.',
        ],
        explanation:
          '`special.gamma(5)` equals `4! = 24.0` and `special.comb(5, 2, exact=True)` returns the exact integer binomial coefficient `10`.',
        xpReward: 30,
      },
    },
    {
      id: 'ch11-special-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-special-code',
        kind: 'code',
        eyebrow: 'SECTION 1 EXERCISE • PYODIDE PROGRAMMING',
        prompt:
          'Using `scipy.special`, compute `fact_five = float(special.gamma(6))` (since Gamma(6) = 5!) and `choose_six_two = int(special.comb(6, 2, exact=True))`.',
        starterCode: `from scipy import special

# TODO: compute Gamma(6) as float and C(6, 2) as exact int
fact_five = 0.0
choose_six_two = 0

print("Gamma(6):", fact_five, "C(6, 2):", choose_six_two)`,
        verifyCode: `assert abs(fact_five - 120.0) < 1e-9, f"Expected fact_five == 120.0, got {fact_five}"
assert choose_six_two == 15, f"Expected choose_six_two == 15, got {choose_six_two}"`,
        hints: [
          'Remember Gamma(n) = (n - 1)!, so 5! is special.gamma(6).',
          'Pass exact=True to special.comb(6, 2, exact=True) for an integer result.',
          'Set `fact_five = float(special.gamma(6))` and `choose_six_two = int(special.comb(6, 2, exact=True))`.',
        ],
        explanation:
          '`special.gamma(6)` evaluates `5! = 120.0`, and `special.comb(6, 2, exact=True)` computes `15`.',
        xpReward: 40,
      },
    },
    {
      id: 'ch11-bessel-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-bessel-code',
        kind: 'code',
        eyebrow: 'SECTION 1 EXERCISE • BESSEL LAB',
        prompt:
          'Using `scipy.special`, evaluate the 0th-order Bessel function at `x = 0.0` (`j0_zero = float(jn(0, 0.0))`) and find the first positive root of `J_0` via `first_root = float(jn_zeros(0, 1)[0])`.',
        starterCode: `from scipy.special import jn, jn_zeros

# TODO: evaluate jn(0, 0.0) and first positive zero via jn_zeros(0, 1)[0]
j0_zero = 0.0
first_root = 0.0

print("J_0(0):", j0_zero, "First root:", round(first_root, 4))`,
        verifyCode: `assert abs(float(j0_zero) - 1.0) < 1e-6, f"Expected j0_zero == 1.0, got {j0_zero}"
assert abs(float(first_root) - 2.4048255) < 1e-4, f"Expected first_root ~2.4048, got {first_root}"`,
        hints: [
          'Call `jn(0, 0.0)` to evaluate Bessel function of the first kind order `0` at `0.0`.',
          '`jn_zeros(0, 1)` returns a 1-element array `[2.40482556]` — index `[0]` for the scalar.',
          'Set `j0_zero = float(jn(0, 0.0))` and `first_root = float(jn_zeros(0, 1)[0])`.',
        ],
        explanation:
          'Every Bessel function of the first kind `J_0` starts at `J_0(0) = 1.0` and crosses zero for the first time near `x ≈ 2.4048`.',
        xpReward: 40,
      },
    },

    // =========================================================================
    // SECTION 2: Single & Multiple Integration (quad, dblquad, tplquad)
    // =========================================================================
    {
      id: 'ch11-sec2-integrate',
      type: 'concept',
      title: 'Section 2 — Definite & Multiple Integration (scipy.integrate)',
      body: [
        'In the Integration tutorial (`scipy.integrate`), SciPy provides `quad` for 1D adaptive quadrature, `dblquad` for double integrals over 2D regions, and `tplquad` for triple integrals.',
        '`integrate.quad(f, x_lower, x_upper)` returns `(val, abserr)`—the estimated definite integral and an upper bound on absolute error. Note that in `dblquad(func, a, b, gfun, hfun)`, the integrand signature expects `(y, x)` (inner variable first).',
      ],
      bullets: [
        'quad(f, a, b) integrates 1D functions (e.g., f(x) = 2x on [0, 6] gives val = 36.0)',
        'dblquad(lambda y, x: ..., x_lower, x_upper, y_lower, y_upper) computes 2D integrals',
        'tplquad(...) extends quadrature cleanly to 3D volumes',
        'Supports infinite bounds (`np.inf`, `-np.inf`) for improper integrals',
      ],
    },
    {
      id: 'ch11-sec2-code',
      type: 'code',
      title: 'Lecture Reference — Single (quad) & Double (dblquad) Quadrature',
      code: `from scipy.integrate import quad, dblquad

def f(x):
    return 2 * x

val, abserr = quad(f, 0, 6)
print("integral value =", val, ", absolute error =", abserr)  # 36.0

# 2D integral over x in [0, 2], y in [0, 3]: Note (y, x) argument order!
vol, _ = dblquad(lambda y, x: x * y, 0, 2, 0, 3)
print("dblquad x*y =", vol)  # 9.0`,
      caption: 'Watch parameter order in `dblquad`: outer variable x is [0, 2], inner y is [0, 3].',
    },
    {
      id: 'ch11-sec2-formula',
      type: 'formula',
      label: 'QUADRATURE SIGNATURE • SCIPY.INTEGRATE',
      expression: 'val, abserr = quad(f, x_lower, x_upper)',
      explanation:
        'Unpack index [0] (the estimated integral) and [1] (absolute integration error estimate).',
    },
    {
      id: 'ch11-integrate-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-integrate-blank',
        kind: 'fill-blank',
        eyebrow: 'SECTION 2 EXERCISE • FILL IN THE BLANKS',
        prompt:
          'Complete the code to import `integrate`, compute the definite integral of `x**2` from `0` to `3`, and extract the integral value from the returned tuple:',
        codeTemplate: `from scipy import {{0}}

result = integrate.{{1}}(lambda x: x**2, 0, 3)
integral_value = result{{2}}`,
        blanks: [
          { placeholder: 'submodule', accepted: ['integrate'] },
          { placeholder: 'function', accepted: ['quad'] },
          { placeholder: 'index', accepted: ['[0]'] },
        ],
        hints: [
          'Import the numerical integration subpackage from `scipy`.',
          'Use `integrate.quad(...)` for 1D adaptive quadrature.',
          '`quad` returns `(value, error)`, so append `[0]` to index the integral value.',
        ],
        explanation:
          '`integrate.quad(lambda x: x**2, 0, 3)` returns `(9.0, ~1e-13)`, and `result[0]` selects the `9.0` area.',
        xpReward: 35,
      },
    },
    {
      id: 'ch11-integrate-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-integrate-code',
        kind: 'code',
        eyebrow: 'SECTION 2 EXERCISE • PYODIDE PROGRAMMING',
        prompt:
          'Use `scipy.integrate.quad` to evaluate the definite integral of `2 * x` from `0` to `6` (or `3 * x**2` on `[0, 2]`) — specifically compute the integral of `3 * x**2` from `0` to `2` into `area` (`8.0`).',
        starterCode: `from scipy.integrate import quad

# TODO: compute area = definite integral of 3 * x**2 from 0 to 2
area = 0.0

print("Area:", area)`,
        verifyCode: `assert isinstance(area, float) or hasattr(area, '__float__'), "area must be numeric"
assert abs(float(area) - 8.0) < 1e-6, f"Expected area ~8.0, got {area}"`,
        hints: [
          'Pass `lambda x: 3 * x**2`, lower limit `0`, and upper limit `2` to `quad`.',
          'Unpack `area, err = quad(lambda x: 3 * x**2, 0, 2)` or take `quad(...)[0]`.',
          'Full solution: `area, _ = quad(lambda x: 3 * x**2, 0, 2)`.',
        ],
        explanation:
          'The antiderivative of `3x^2` is `x^3`, so on `[0, 2]` `quad` converges to `2^3 - 0 = 8.0`.',
        xpReward: 40,
      },
    },
    {
      id: 'ch11-dblquad-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-dblquad-code',
        kind: 'code',
        eyebrow: 'SECTION 2 EXERCISE • DOUBLE INTEGRAL LAB',
        prompt:
          'Use `scipy.integrate.dblquad` to evaluate the double integral of `lambda y, x: x * y` over `x` from `0` to `2` and `y` from `0` to `3`, storing the scalar integral in `vol` (`9.0`).',
        starterCode: `from scipy.integrate import dblquad

# TODO: compute vol = dblquad(lambda y, x: x * y, 0, 2, 0, 3)[0]
vol = 0.0

print("Double integral:", vol)`,
        verifyCode: `assert abs(float(vol) - 9.0) < 1e-6, f"Expected vol == 9.0, got {vol}"`,
        hints: [
          'Remember `dblquad(func, x_lower, x_upper, y_lower, y_upper)` passes `(y, x)` to `func`.',
          'Unpack `vol, _ = dblquad(lambda y, x: x * y, 0, 2, 0, 3)`.',
          'Analytically: integral of x on [0,2] is 2, integral of y on [0,3] is 4.5 -> 2 * 4.5 = 9.0.',
        ],
        explanation:
          '`dblquad(lambda y, x: x * y, 0, 2, 0, 3)` computes `((2^2)/2) * ((3^2)/2) = 2 * 4.5 = 9.0`.',
        xpReward: 45,
      },
    },

    // =========================================================================
    // SECTION 3: Ordinary Differential Equations (odeint, solve_ivp) & Derivatives
    // =========================================================================
    {
      id: 'ch11-sec3-odeint',
      type: 'concept',
      title: 'Section 3 — Ordinary Differential Equations (odeint & solve_ivp)',
      body: [
        'To solve an Ordinary Differential Equation `dy/dt = f(y, t)` given an initial condition `y(t_0) = y_0`, SciPy provides the classic `scipy.integrate.odeint(func, y0, t)` alongside the modern `scipy.integrate.solve_ivp(fun, t_span, y0)`.',
        'Notice the argument order difference: classic `odeint` calls `func(y, t)` and returns a 2D array of shape `(len(t), len(y0))`, while `solve_ivp` calls `fun(t, y)` and returns a solution object.',
      ],
      bullets: [
        'odeint(dx, y0=0, t=np.arange(0, 10, 1)) integrates dy/dt = dx(y, t) across time points t',
        'For dy/dt = 2*t*3 + 2*t (= 8t) with y(0) = 0, exact solution is y(t) = 4t^2',
        'y_t has shape (N, 1), so column y_t[:, 0] holds the scalar trajectory',
        'Modern SciPy recommends `solve_ivp` for new code, while `odeint` remains ubiquitous in coursework',
      ],
    },
    {
      id: 'ch11-sec3-code',
      type: 'code',
      title: 'Lecture Reference — Integrating dy/dt = 2*t*3 + 2*t with odeint',
      code: `import numpy as np
from scipy.integrate import odeint

def dx(y, t):
    return 2 * t * 3 + 2 * t  # simplifies to 8*t

t = np.arange(0, 10, 1)
y_t = odeint(dx, 0, t)
print("y(3):", round(float(y_t[3, 0]), 1))  # 4 * 3^2 = 36.0
print("type:", type(y_t), "shape:", y_t.shape)`,
      caption: 'Integrating 8t from t=0 gives y(t) = 4t^2: at t=3, y(3) = 36.0.',
    },
    {
      id: 'ch11-sec3-derivative-refresher',
      type: 'refresher',
      label: 'SCIPI VERSION NOTE • NUMERICAL DERIVATIVES',
      title: 'scipy.misc.derivative & Central Finite Differences',
      body: 'Older notebooks used `from scipy.misc import derivative` to approximate `df/dx`. Because `scipy.misc.derivative` was deprecated in SciPy 1.10 and removed in modern SciPy 1.12+, compute central finite differences directly in NumPy or use `scipy.differentiate.derivative`: `(f(x + h) - f(x - h)) / (2 * h)`.',
      code: `def central_diff(f, x, dx=1e-6):
    return (f(x + dx) - f(x - dx)) / (2 * dx)

print("d/dx (x^2) at x=3:", round(central_diff(lambda x: x**2, 3.0), 4))  # 6.0`,
    },
    {
      id: 'ch11-odeint-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-odeint-trace',
        kind: 'trace',
        eyebrow: 'SECTION 3 EXERCISE • OUTPUT TRACING',
        prompt:
          'Trace `odeint` solving `dy/dt = 2*t*3 + 2*t` (`8*t`) from `y(0) = 0` and predict STDOUT at `t = 2` and `t = 3`:',
        codeSnippet: `import numpy as np
from scipy.integrate import odeint

def dx(y, t):
    return 2 * t * 3 + 2 * t

t = np.arange(0, 5, 1)
y_t = odeint(dx, 0, t)
print(round(float(y_t[2, 0]), 1))
print(round(float(y_t[3, 0]), 1))`,
        expectedOutputs: ['16.0\n36.0', '16\n36'],
        tracePlaceholder: 'Line 1\nLine 2',
        hints: [
          'Simplify `2*t*3 + 2*t` = `6t + 2t = 8t`.',
          'Integrate `dy/dt = 8t` with `y(0) = 0`: `y(t) = 4 * t^2`.',
          'Evaluate at `t = 2` (`4 * 4 = 16.0`) and `t = 3` (`4 * 9 = 36.0`).',
        ],
        explanation:
          'Since `dy/dt = 8t` and `y(0) = 0`, `y(t) = 4t^2`: `y(2) = 16.0` and `y(3) = 36.0`.',
        xpReward: 35,
      },
    },
    {
      id: 'ch11-odeint-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-odeint-blank',
        kind: 'fill-blank',
        eyebrow: 'SECTION 3 EXERCISE • FILL IN THE BLANKS',
        prompt:
          'Complete the `odeint` setup to integrate `dx(y, t)` starting from initial value `y(0) = 0`:',
        codeTemplate: `import numpy as np
from scipy.integrate import {{0}}

t = np.arange(0, 10, 1)
y_t = {{1}}(dx, {{2}}, t)`,
        blanks: [
          { placeholder: 'solver', accepted: ['odeint'] },
          { placeholder: 'solver_call', accepted: ['odeint'] },
          { placeholder: 'y0', accepted: ['0', '0.0'] },
        ],
        hints: [
          'Classic ODE solver in `scipy.integrate` is `odeint`.',
          'Call `odeint(dx, y0, t)` with initial state `0` as the second argument.',
          'All three blanks resolve cleanly to `odeint`, `odeint`, and `0`.',
        ],
        explanation:
          '`from scipy.integrate import odeint` + `odeint(dx, 0, t)` integrates over the time grid `t`.',
        xpReward: 30,
      },
    },
    {
      id: 'ch11-odeint-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-odeint-code',
        kind: 'code',
        eyebrow: 'SECTION 3 EXERCISE • PYODIDE PROGRAMMING',
        prompt:
          'Solve `dy/dt = 6 * t` with initial value `y(0) = 0` over `t = np.arange(0, 5, 1)` using `scipy.integrate.odeint`, then store `y(4)` in `y_at_4 = float(y_t[4, 0])` (`48.0`).',
        starterCode: `import numpy as np
from scipy.integrate import odeint

def rhs(y, t):
    return 6 * t

t = np.arange(0, 5, 1)
# TODO: call odeint(rhs, 0, t) and extract y_at_4 = float(y_t[4, 0])
y_t = None
y_at_4 = 0.0

print("y(4):", y_at_4)`,
        verifyCode: `assert y_t is not None, "Call odeint and assign to y_t"
assert abs(float(y_at_4) - 48.0) < 1e-4, f"Expected y(4) == 48.0, got {y_at_4}"`,
        hints: [
          'Run `y_t = odeint(rhs, 0, t)`.',
          'Index row 4, column 0 via `float(y_t[4, 0])`.',
          'Analytically: integral of `6t` from `0` to `4` is `3 * 4^2 = 48.0`.',
        ],
        explanation:
          '`odeint(rhs, 0, t)` integrates `dy/dt = 6t` to `y(t) = 3t^2`, so `y(4) = 48.0`.',
        xpReward: 40,
      },
    },

    // =========================================================================
    // SECTION 4: scipy.linalg
    // =========================================================================
    {
      id: 'ch11-sec4-linalg',
      type: 'concept',
      title: 'Section 4 — Dense Linear Algebra (scipy.linalg)',
      body: [
        'While NumPy includes `numpy.linalg`, the official SciPy User Guide recommends `scipy.linalg` because it is always compiled with full BLAS/LAPACK support and offers richer matrix decompositions (LU, Cholesky, QR, Schur, SVD, and generalized eigenvalues).',
        'Instead of inverting a matrix explicitly (`inv(A) @ b`), always call `scipy.linalg.solve(A, b)`—it runs LU factorization directly, which is both faster and far more numerically stable.',
      ],
      bullets: [
        'linalg.solve(A, b) solves square linear systems Ax = b cleanly via LAPACK',
        'linalg.det(A) & linalg.inv(A) compute matrix determinants and inverses',
        'linalg.svd(A) computes Singular Value Decomposition U, s, Vh',
        'linalg.eig(A) / eigh(A) compute eigenvalues & eigenvectors (use eigh for symmetric matrices)',
      ],
    },
    {
      id: 'ch11-linalg-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-linalg-trace',
        kind: 'trace',
        eyebrow: 'SECTION 4 EXERCISE • OUTPUT TRACING',
        prompt:
          'Trace the determinant computed by `scipy.linalg.det` and predict the exact printed STDOUT:',
        codeSnippet: `import numpy as np
from scipy import linalg

A = np.array([[4, 2], [1, 3]])
print(round(float(linalg.det(A)), 1))`,
        expectedOutputs: ['10.0', '10'],
        tracePlaceholder: 'Exact STDOUT value',
        hints: [
          'For a 2x2 matrix [[a, b], [c, d]], det(A) = a*d - b*c.',
          'Compute (4 * 3) - (2 * 1).',
          '12 - 2 = 10, printed as 10.0 due to float(...) and round(..., 1).',
        ],
        explanation:
          'The 2x2 determinant `4*3 - 2*1 = 10.0`. `round(float(...), 1)` prints `10.0`.',
        xpReward: 30,
      },
    },
    {
      id: 'ch11-linalg-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-linalg-code',
        kind: 'code',
        eyebrow: 'SECTION 4 EXERCISE • PYODIDE PROGRAMMING',
        prompt:
          'Solve the linear system `2x + y = 5` and `x + 3y = 5` using `scipy.linalg.solve(A, b)` and store the solution vector in `sol`.',
        starterCode: `import numpy as np
from scipy import linalg

A = np.array([[2.0, 1.0], [1.0, 3.0]])
b = np.array([5.0, 5.0])

# TODO: solve Ax = b using scipy.linalg.solve
sol = None

print("Solution:", sol)`,
        verifyCode: `assert sol is not None, "Assign the solution array to sol"
import numpy as _np
assert _np.allclose(sol, [2.0, 1.0], atol=1e-6), f"Expected [2.0, 1.0], got {sol}"`,
        hints: [
          'Do not compute inv(A) @ b; call `linalg.solve(A, b)` directly.',
          'A has shape (2, 2) and b has shape (2,).',
          'Set `sol = linalg.solve(A, b)`. Substituting gives 2(2)+1=5 and 2+3(1)=5.',
        ],
        explanation:
          '`linalg.solve(A, b)` solves `Ax = b` using LU factorization and yields `array([2., 1.])`.',
        xpReward: 40,
      },
    },

    // =========================================================================
    // SECTION 5: Discrete Fourier Transform (scipy.fft) & Signal Synthesis
    // =========================================================================
    {
      id: 'ch11-sec5-fft-signal',
      type: 'concept',
      title: 'Section 5 — Discrete Fourier Transform (scipy.fft) & Signal Synthesis',
      body: [
        'In the Discrete Fourier Transform lecture (`sr = 100`, `ts = 1.0/sr`), we build a composite waveform `x4 = x1 + x2 + x3` by summing three sine waves at `1 Hz` (amp `3`), `4 Hz` (amp `1`), and `7 Hz` (amp `0.5`).',
        'Applying `scipy.fft.rfft(x4)` transforms the time-domain signal into frequency space, where `scipy.fft.rfftfreq(len(t), d=ts)` and `scipy.signal.find_peaks` recover the exact constituent frequencies `[1.0, 4.0, 7.0] Hz`.',
      ],
      bullets: [
        'fft.rfft(x4) / fft.irfft(X) compute fast 1D real-input DFTs and inverse transforms',
        'fft.rfftfreq(N, d=ts) maps FFT bin indices to exact physical frequencies in Hz',
        'signal.find_peaks(mag, height=...) extracts resonant spectral peaks cleanly',
        'Peak amplitudes scale proportionally (`|X(f)| ≈ N * A / 2` -> `150`, `50`, `25` at 1, 4, 7 Hz)',
      ],
    },
    {
      id: 'ch11-sec5-code',
      type: 'code',
      title: 'Lecture Reference — Composite 1 Hz + 4 Hz + 7 Hz Wave DFT',
      code: `import numpy as np
from scipy import fft, signal

sr = 100
ts = 1.0 / sr
t = np.arange(0, 1, ts)
x1 = 3 * np.sin(2 * np.pi * 1 * t)
x2 = np.sin(2 * np.pi * 4 * t)
x3 = 0.5 * np.sin(2 * np.pi * 7 * t)
x4 = x1 + x2 + x3

mag = np.abs(fft.rfft(x4))
freqs = fft.rfftfreq(len(t), d=ts)
peaks, _ = signal.find_peaks(mag, height=15)
print("Frequencies (Hz):", [float(freqs[p]) for p in peaks])  # [1.0, 4.0, 7.0]`,
      caption: 'Exact signal synthesis from lecture recovered cleanly via `scipy.fft.rfft`.',
    },
    {
      id: 'ch11-fft-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-fft-blank',
        kind: 'fill-blank',
        eyebrow: 'SECTION 5 EXERCISE • FILL IN THE BLANKS',
        prompt:
          'Fill in the missing `scipy.fft` and `scipy.signal` function names to transform a real signal `sig` sampled at `200 Hz` (`d = 1/200`) and detect prominent frequency peaks:',
        codeTemplate: `import numpy as np
from scipy import fft, signal

spectrum = np.abs(fft.{{0}}(sig))
freqs = fft.{{1}}(len(sig), d=1 / 200)
peaks, _ = signal.{{2}}(spectrum, height=50)`,
        blanks: [
          { placeholder: 'real_fft', accepted: ['rfft'] },
          { placeholder: 'freq_bins', accepted: ['rfftfreq'] },
          { placeholder: 'peak_fn', accepted: ['find_peaks'] },
        ],
        hints: [
          'For real-valued inputs, `scipy.fft` provides a real-only FFT that halves output length.',
          'Frequency bins matching `rfft` come from `fft.rfftfreq(N, d=...)`.',
          'Use `rfft`, `rfftfreq`, and `find_peaks`.',
        ],
        explanation:
          '`fft.rfft` + `fft.rfftfreq` compute the one-sided spectrum, and `signal.find_peaks` extracts peak bin indices.',
        xpReward: 35,
      },
    },
    {
      id: 'ch11-dft-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-dft-code',
        kind: 'code',
        eyebrow: 'SECTION 5 EXERCISE • COMPOSITE DFT LAB',
        prompt:
          'Take the lecture composite wave `x4 = x1 + x2 + x3` (`1 Hz`, `4 Hz`, `7 Hz` sampled at `sr = 100 Hz`), compute `mag = np.abs(fft.rfft(x4))` and `freqs = fft.rfftfreq(len(t), d=ts)`, then set `dominant_hz` to the strongest frequency (`1.0`) and `peak_freqs` (sorted list of floats with `height=15` in `find_peaks`) to `[1.0, 4.0, 7.0]`.',
        starterCode: `import numpy as np
from scipy import fft, signal

sr = 100
ts = 1.0 / sr
t = np.arange(0, 1, ts)
x4 = (
    3 * np.sin(2 * np.pi * 1 * t)
    + np.sin(2 * np.pi * 4 * t)
    + 0.5 * np.sin(2 * np.pi * 7 * t)
)

# TODO: compute mag via fft.rfft(x4), freqs via fft.rfftfreq, dominant_hz, and peak_freqs
mag = None
freqs = None
dominant_hz = 0.0
peak_freqs = []

print("Dominant Hz:", dominant_hz, "All peaks:", peak_freqs)`,
        verifyCode: `assert mag is not None and freqs is not None, "Compute mag and freqs first"
assert abs(float(dominant_hz) - 1.0) < 1e-6, f"Expected dominant_hz == 1.0, got {dominant_hz}"
assert peak_freqs == [1.0, 4.0, 7.0], f"Expected [1.0, 4.0, 7.0], got {peak_freqs}"`,
        hints: [
          'Compute `mag = np.abs(fft.rfft(x4))` and `freqs = fft.rfftfreq(len(t), d=ts)`.',
          'Strongest bin is `dominant_hz = float(freqs[np.argmax(mag)])`.',
          'Call `peaks, _ = signal.find_peaks(mag, height=15)` and `peak_freqs = sorted([float(freqs[p]) for p in peaks])`.',
        ],
        explanation:
          '`rfft` isolates exact spikes at `1.0 Hz` (`150.0`), `4.0 Hz` (`50.0`), and `7.0 Hz` (`25.0`), so `find_peaks(mag, height=15)` recovers `[1.0, 4.0, 7.0]`.',
        xpReward: 45,
      },
    },
    {
      id: 'ch11-tutorial-mcq-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-tutorial-mcq',
        kind: 'mcq',
        eyebrow: 'SECTION 5 EXERCISE • SCIPY USER GUIDE ARCHITECTURE',
        prompt:
          'According to the official SciPy User Guide (`docs.scipy.org/doc/scipy/tutorial/`), which routine should you use to integrate an initial-value ordinary differential equation `dy/dt = f(t, y)` from `t = 0` to `t = 10`?',
        options: [
          'scipy.integrate.solve_ivp — modern adaptive Runge-Kutta / stiff ODE initial-value solver (companion to classic odeint)',
          'scipy.fft.rfft — 1D real Fast Fourier Transform',
          'scipy.linalg.svd — Singular Value Decomposition of a matrix',
          'scipy.signal.find_peaks — local maxima detector in 1D arrays',
        ],
        correctOptionIndex: 0,
        hints: [
          'Initial-value problems (IVPs) are differential equations with known starting state y(t0) = y0.',
          'Numerical integration and ODE solvers live in `scipy.integrate`.',
          '`scipy.integrate.solve_ivp` solves dy/dt = f(t, y) over `t_span`.',
        ],
        explanation:
          '`scipy.integrate.solve_ivp` (alongside classic `odeint`) is SciPy’s standard ODE initial-value solver supporting RK45, RK23, Radau, and BDF methods.',
        xpReward: 30,
      },
    },
  ],
};
