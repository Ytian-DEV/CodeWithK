import type { LessonChapter } from '@/engine/types';

export const CH11_USER_GUIDE: LessonChapter = {
  id: 'scipy-11',
  trackId: 'scipy',
  order: 11,
  slug: 'user-guide',
  title: 'SciPy User Guide',
  subtitle:
    'Core modules from the official SciPy Tutorial: special functions, numerical integration, linear algebra, FFT, and signal processing.',
  estimatedMinutes: 20,
  starterLabCode: `import numpy as np
from scipy import special, integrate, linalg, fft, signal

# 1. Special functions
print("Gamma(5):", special.gamma(5), "C(5,2):", special.comb(5, 2, exact=True))

# 2. Definite integration
area, err = integrate.quad(lambda x: 3 * x**2, 0, 2)
print("Integral 3x^2 [0,2]:", round(area, 4), "err:", f"{err:.1e}")

# 3. Linear system Ax = b
A = np.array([[2.0, 1.0], [1.0, 3.0]])
b = np.array([5.0, 5.0])
print("linalg.solve:", np.round(linalg.solve(A, b), 3).tolist())

# 4. Real FFT + Peak detection
t = np.linspace(0, 1, 200, endpoint=False)
sig = np.sin(2 * np.pi * 12 * t)
freqs = fft.rfftfreq(len(t), d=1 / 200)
mag = np.abs(fft.rfft(sig))
peaks, _ = signal.find_peaks(mag, height=50)
print("Dominant Hz:", float(freqs[peaks[0]]))`,
  blocks: [
    // =========================================================================
    // SECTION 1: scipy.special
    // =========================================================================
    {
      id: 'ch11-sec1-special',
      type: 'concept',
      title: 'Section 1 — Special Functions (scipy.special)',
      body: [
        'The official SciPy User Guide introduces `scipy.special` as the foundation for transcendental and combinatorial mathematics across physics, engineering, and statistics.',
        'All `scipy.special` routines operate element-wise as NumPy universal functions (ufuncs) with C/Fortran precision—covering Gamma/Beta functions, error functions (`erf`), Bessel functions (`jv`), and exact binomial coefficients (`comb`).',
      ],
      bullets: [
        'special.gamma(n) evaluates Gamma(n) = (n - 1)! for positive integers (e.g., gamma(5) == 24.0)',
        'special.comb(n, k, exact=True) computes exact integer combinations C(n, k)',
        'special.erf(x) gives the Gauss error function used inside normal CDF calculations',
        'special.jv(v, z) evaluates Bessel functions of the first kind of real order v',
      ],
    },
    {
      id: 'ch11-sec1-code',
      type: 'code',
      title: 'Official Tutorial Pattern — Vectorized special Ufuncs',
      code: `from scipy import special
import numpy as np

print("gamma(5):", special.gamma(5))            # 24.0
print("comb(5, 2):", special.comb(5, 2, exact=True))  # 10
print("erf(0):", round(float(special.erf(0)), 4))     # 0.0`,
      caption: 'Reference: docs.scipy.org/doc/scipy/tutorial/special.html',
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

    // =========================================================================
    // SECTION 2: scipy.integrate
    // =========================================================================
    {
      id: 'ch11-sec2-integrate',
      type: 'concept',
      title: 'Section 2 — Numerical Integration & ODEs (scipy.integrate)',
      body: [
        'In the Integration tutorial (`scipy.integrate`), SciPy provides adaptive Gaussian quadrature (`quad`) for definite integrals and Runge-Kutta solvers (`solve_ivp`) for ordinary differential equations.',
        '`integrate.quad(func, a, b)` returns a 2-tuple `(integral_value, abs_error_estimate)`, making it important to unpack both values cleanly before arithmetic.',
      ],
      bullets: [
        'integrate.quad(f, a, b) integrates 1D functions over finite or infinite (`np.inf`) bounds',
        'integrate.dblquad / tplquad compute double and triple integrals over nested bounds',
        'integrate.solve_ivp(fun, t_span, y0) integrates initial-value ODE systems dy/dt = fun(t, y)',
        'integrate.simpson(y, x=x) / trapezoid(y, x=x) integrate pre-sampled discrete arrays',
      ],
    },
    {
      id: 'ch11-sec2-formula',
      type: 'formula',
      label: 'QUADRATURE SIGNATURE • SCIPY.INTEGRATE',
      expression: 'value, abs_error = integrate.quad(lambda x: f(x), a, b)',
      explanation:
        'Unpack index [0] (the estimated integral) and [1] (an upper bound on absolute integration error).',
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
          'Use `scipy.integrate.quad` to evaluate the definite integral of `3 * x**2` from `0` to `2` and store the float result in `area` (analytical value: `8.0`).',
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

    // =========================================================================
    // SECTION 3: scipy.linalg
    // =========================================================================
    {
      id: 'ch11-sec3-linalg',
      type: 'concept',
      title: 'Section 3 — Dense Linear Algebra (scipy.linalg)',
      body: [
        'While NumPy includes `numpy.linalg`, the official SciPy User Guide recommends `scipy.linalg` because it is always compiled with full BLAS/LAPACK support and offers richer matrix decompositions (LU, Cholesky, QR, Schur, SVD, and generalized eigenvalues).',
        'Instead of inverting a matrix explicitly (`inv(A) @ b`), always call `scipy.linalg.solve(A, b)`—it runs LU factorization directly, which is both faster and far more numerically stable.',
      ],
      bullets: [
        'linalg.solve(A, b) solves square linear systems Ax = b cleanly via LAPACK',
        'linalg.det(A) & linalg.inv(A) compute matrix determinants and inverses',
        'linalg.svd(A) computes Singular Value Decomposition U, s, Vh',
        'linalg.eig(A) / eigh(A) compute eigenvalues & eigenvectors (use eigh for symmetric/Hermitian matrices)',
      ],
    },
    {
      id: 'ch11-linalg-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-linalg-trace',
        kind: 'trace',
        eyebrow: 'SECTION 3 EXERCISE • OUTPUT TRACING',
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
        eyebrow: 'SECTION 3 EXERCISE • PYODIDE PROGRAMMING',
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
    // SECTION 4: scipy.fft & scipy.signal
    // =========================================================================
    {
      id: 'ch11-sec4-fft-signal',
      type: 'concept',
      title: 'Section 4 — Fourier Transforms (scipy.fft) & Signals (scipy.signal)',
      body: [
        'Modern SciPy (`scipy.fft`) replaces the legacy `fftpack` module for Discrete Fourier Transforms. For real-valued sensor signals, `fft.rfft` and `fft.rfftfreq` compute only the positive-frequency half of the spectrum—cutting runtime and memory nearly in half.',
        'Pairing `scipy.fft` with `scipy.signal.find_peaks` lets you locate resonant harmonics, filter noise via Savitzky-Golay (`savgol_filter`), or design Butterworth filters (`butter`, `sosfilt`).',
      ],
      bullets: [
        'fft.rfft(x) / fft.irfft(X) compute fast 1D real-input transforms and inverses',
        'fft.rfftfreq(N, d=dt) generates exact physical frequencies in Hz matching rfft bins',
        'signal.find_peaks(arr, height=...) locates local maxima and returns `(peaks, properties)`',
        'signal.savgol_filter(y, window_length, polyorder) smooths noisy data while preserving peaks',
      ],
    },
    {
      id: 'ch11-fft-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-fft-blank',
        kind: 'fill-blank',
        eyebrow: 'SECTION 4 EXERCISE • FILL IN THE BLANKS',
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
      id: 'ch11-tutorial-mcq-block',
      type: 'challenge',
      challenge: {
        id: 'ch11-tutorial-mcq',
        kind: 'mcq',
        eyebrow: 'SECTION 4 EXERCISE • SCIPY USER GUIDE ARCHITECTURE',
        prompt:
          'According to the official SciPy User Guide (`docs.scipy.org/doc/scipy/tutorial/`), which routine should you use to integrate an initial-value ordinary differential equation `dy/dt = f(t, y)` from `t = 0` to `t = 10`?',
        options: [
          'scipy.integrate.solve_ivp — adaptive Runge-Kutta / stiff ODE initial-value solver',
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
          '`scipy.integrate.solve_ivp` is SciPy’s standard ODE initial-value solver supporting RK45, RK23, Radau, and BDF methods.',
        xpReward: 30,
      },
    },
  ],
};
