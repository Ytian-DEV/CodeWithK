import type { ChallengeSpec } from '@/engine/types';

export interface CapstoneExercise {
  id: string;
  section: 'trace' | 'fill-blank' | 'code';
  topicTags: string[];
  challenge: ChallengeSpec;
}

/**
 * Cumulative cross-chapter mastery suite shown after finishing all 11 SciPy chapters:
 * 4 Output Tracing + 4 Fill-in-the-Blanks + 4 Live Pyodide Programming problems.
 */
export const FINAL_CAPSTONE_EXERCISES: CapstoneExercise[] = [
  // =========================================================================
  // PART 1: OUTPUT TRACING (4)
  // =========================================================================
  {
    id: 'cap-trace-01',
    section: 'trace',
    topicTags: ['constants', 'special'],
    challenge: {
      id: 'cap-trace-01',
      kind: 'trace',
      eyebrow: 'FINAL TRACE 01 • CONSTANTS + SPECIAL',
      prompt: 'Trace this combination of `scipy.constants` and `scipy.special` and predict STDOUT:',
      codeSnippet: `from scipy import constants, special

print(int(constants.kibi) + special.comb(4, 2, exact=True))`,
      expectedOutputs: ['1030'],
      tracePlaceholder: 'Exact integer output',
      hints: [
        '`constants.kibi` is the binary kibibyte `1024`.',
        '`special.comb(4, 2, exact=True)` evaluates 4 choose 2 = 6.',
        '1024 + 6 = 1030.',
      ],
      explanation: '`constants.kibi` (`1024`) plus `comb(4, 2)` (`6`) equals `1030`.',
      xpReward: 35,
    },
  },
  {
    id: 'cap-trace-02',
    section: 'trace',
    topicTags: ['sparse', 'csgraph'],
    challenge: {
      id: 'cap-trace-02',
      kind: 'trace',
      eyebrow: 'FINAL TRACE 02 • CSR SPARSE + DIJKSTRA',
      prompt: 'Trace stored nonzeros `G.nnz` and shortest path distance `d[2]` printed on one line:',
      codeSnippet: `from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra

G = csr_matrix([
    [0, 4, 0],
    [4, 0, 1],
    [0, 1, 0],
])
d = dijkstra(G, directed=False, indices=0)
print(int(G.nnz), int(d[2]))`,
      expectedOutputs: ['4 5'],
      tracePlaceholder: 'e.g. X Y',
      hints: [
        'Count non-zero cells in the 3x3 matrix `G`: entries (0,1), (1,0), (1,2), and (2,1).',
        'From node 0 to node 2, the path goes `0 -> 1 -> 2` with total weight `4 + 1`.',
        '`G.nnz` is `4` and `d[2]` is `5`, so Python prints `4 5`.',
      ],
      explanation:
        'Symmetry stores 4 non-zero directed entries (`nnz = 4`), while path `0 -> 1 -> 2` costs `4 + 1 = 5`.',
      xpReward: 40,
    },
  },
  {
    id: 'cap-trace-03',
    section: 'trace',
    topicTags: ['linalg', 'integrate'],
    challenge: {
      id: 'cap-trace-03',
      kind: 'trace',
      eyebrow: 'FINAL TRACE 03 • LINALG + INTEGRATE',
      prompt: 'Trace `linalg.solve` feeding into the upper limit of `integrate.quad`:',
      codeSnippet: `import numpy as np
from scipy import integrate, linalg

A = np.array([[3.0, 0.0], [0.0, 2.0]])
b = np.array([6.0, 8.0])
x = linalg.solve(A, b)
area, _ = integrate.quad(lambda t: 1.0, 0, x[1])
print(round(float(x[0]), 1), round(float(area), 1))`,
      expectedOutputs: ['2.0 4.0', '2 4'],
      tracePlaceholder: 'e.g. X.X Y.Y',
      hints: [
        '`3 * x[0] = 6` -> `x[0] = 2.0`, and `2 * x[1] = 8` -> `x[1] = 4.0`.',
        'Integrating constant `1.0` from `0` to `4.0` equals the width of the interval `4.0`.',
        'Prints `2.0 4.0`.',
      ],
      explanation:
        'Solving the diagonal system gives `x = [2.0, 4.0]`; integrating `1.0` on `[0, 4.0]` returns `area = 4.0`.',
      xpReward: 40,
    },
  },
  {
    id: 'cap-trace-04',
    section: 'trace',
    topicTags: ['interpolate', 'stats'],
    challenge: {
      id: 'cap-trace-04',
      kind: 'trace',
      eyebrow: 'FINAL TRACE 04 • INTERPOLATE + STATS',
      prompt: 'Trace `interp1d` sampled into `stats.describe`:',
      codeSnippet: `from scipy.interpolate import interp1d
from scipy import stats

f = interp1d([0, 2, 4], [10, 20, 30])
vals = [float(f(1)), float(f(2)), float(f(3))]
desc = stats.describe(vals)
print(desc.nobs, round(float(desc.mean), 1))`,
      expectedOutputs: ['3 20.0', '3 20'],
      tracePlaceholder: 'e.g. N M.M',
      hints: [
        '`f(1) = 15.0`, `f(2) = 20.0`, `f(3) = 25.0`.',
        '`vals` has 3 evenly spaced numbers centered at `20.0`.',
        'Prints `3 20.0`.',
      ],
      explanation:
        'Sampling `[15.0, 20.0, 25.0]` produces `nobs = 3` and `mean = 20.0`.',
      xpReward: 40,
    },
  },

  // =========================================================================
  // PART 2: FILL IN THE BLANKS (4)
  // =========================================================================
  {
    id: 'cap-blank-01',
    section: 'fill-blank',
    topicTags: ['optimize', 'linalg'],
    challenge: {
      id: 'cap-blank-01',
      kind: 'fill-blank',
      eyebrow: 'FINAL FILL-BLANK 01 • OPTIMIZE + LINALG',
      prompt:
        'Fill in the blanks to minimize a convex quadratic with BFGS and solve a 2x2 system with `linalg`:',
      codeTemplate: `from scipy.optimize import {{0}}
from scipy import linalg

opt = minimize(lambda x: (x - 5)**2 + 2, x0=0.0, method={{1}})
min_val = float(opt.{{2}})
x_vec = linalg.{{3}}([[2, 1], [1, 3]], [min_val, 5])`,
      blanks: [
        { placeholder: 'opt_fn', accepted: ['minimize'] },
        { placeholder: "'BFGS'", accepted: ["'BFGS'", '"BFGS"'] },
        { placeholder: 'fun_attr', accepted: ['fun'] },
        { placeholder: 'solve_fn', accepted: ['solve'] },
      ],
      hints: [
        'Use `minimize` for unconstrained scalar/vector minimization.',
        "Pass `method='BFGS'` and read the scalar optimum via `opt.fun`.",
        'Solve `Ax = b` cleanly with `linalg.solve`.',
      ],
      explanation:
        '`minimize(..., method="BFGS").fun` gives the minimum value, which feeds directly into `linalg.solve(A, b)`.',
      xpReward: 40,
    },
  },
  {
    id: 'cap-blank-02',
    section: 'fill-blank',
    topicTags: ['sparse', 'csgraph'],
    challenge: {
      id: 'cap-blank-02',
      kind: 'fill-blank',
      eyebrow: 'FINAL FILL-BLANK 02 • SPARSE + BFS GRAPH',
      prompt:
        'Complete this sparse graph workflow to construct a CSR adjacency matrix and run undirected Breadth-First Search:',
      codeTemplate: `from scipy.sparse import {{0}}
from scipy.sparse.csgraph import {{1}}

adj = csr_matrix([[0, 1, 0], [1, 0, 1], [0, 1, 0]])
order = breadth_first_order(adj, i_start=0, directed={{2}}, return_predecessors=False)`,
      blanks: [
        { placeholder: 'csr', accepted: ['csr_matrix'] },
        { placeholder: 'bfs_fn', accepted: ['breadth_first_order'] },
        { placeholder: 'False', accepted: ['False'] },
      ],
      hints: [
        'Compressed Sparse Row constructor in `scipy.sparse` is `csr_matrix`.',
        'Breadth-first traversal in `csgraph` is named `breadth_first_order`.',
        'Mark the graph undirected with `directed=False`.',
      ],
      explanation:
        '`csr_matrix` + `breadth_first_order(..., directed=False)` traverses connected vertices in level order.',
      xpReward: 40,
    },
  },
  {
    id: 'cap-blank-03',
    section: 'fill-blank',
    topicTags: ['spatial', 'integrate'],
    challenge: {
      id: 'cap-blank-03',
      kind: 'fill-blank',
      eyebrow: 'FINAL FILL-BLANK 03 • KDTREE + QUADRATURE',
      prompt:
        'Complete the pipeline that finds the nearest neighbor distance `radius` via `KDTree` and integrates a circular density `2 * pi * r` from `0` to `radius`:',
      codeTemplate: `import math
from scipy.spatial import {{0}}
from scipy.integrate import {{1}}

radius, _ = KDTree([[0, 0], [3, 0], [5, 5]]).{{2}}([0, 1])
mass, _ = quad(lambda r: 2 * math.pi * r, 0, radius)`,
      blanks: [
        { placeholder: 'tree_cls', accepted: ['KDTree'] },
        { placeholder: 'quad_fn', accepted: ['quad'] },
        { placeholder: 'lookup', accepted: ['query'] },
      ],
      hints: [
        'Use `KDTree` from `scipy.spatial` and `quad` from `scipy.integrate`.',
        'Call `.query([0, 1])` on the `KDTree` instance to obtain `(dist, index)`.',
        'The integral of `2 * pi * r` from `0` to `1.0` equals `pi * 1^2 = pi`.',
      ],
      explanation:
        '`KDTree.query` retrieves exact nearest-neighbor distance `radius`, and `quad` integrates over `[0, radius]`.',
      xpReward: 40,
    },
  },
  {
    id: 'cap-blank-04',
    section: 'fill-blank',
    topicTags: ['fft', 'signal', 'stats'],
    challenge: {
      id: 'cap-blank-04',
      kind: 'fill-blank',
      eyebrow: 'FINAL FILL-BLANK 04 • FFT + SIGNAL + STATS',
      prompt:
        'Complete this end-to-end spectral + statistical analysis script for a 1D sensor signal `y`:',
      codeTemplate: `import numpy as np
from scipy import fft, signal, {{0}}

mag = np.abs(fft.{{1}}(y))
peaks, _ = signal.{{2}}(mag, height=10)
summary = stats.{{3}}(y)`,
      blanks: [
        { placeholder: 'stats_mod', accepted: ['stats'] },
        { placeholder: 'fft_fn', accepted: ['rfft'] },
        { placeholder: 'peaks_fn', accepted: ['find_peaks'] },
        { placeholder: 'summary_fn', accepted: ['describe'] },
      ],
      hints: [
        'Import `stats` alongside `fft` and `signal`.',
        'For real-valued arrays `y`, compute the spectrum using `fft.rfft(y)`.',
        'Detect peaks with `signal.find_peaks` and summarize `y` with `stats.describe`.',
      ],
      explanation:
        'Combining `fft.rfft`, `signal.find_peaks`, and `stats.describe` captures both frequency peaks and time-domain summary statistics.',
      xpReward: 45,
    },
  },

  // =========================================================================
  // PART 3: LIVE PYODIDE PROGRAMMING (4)
  // =========================================================================
  {
    id: 'cap-code-01',
    section: 'code',
    topicTags: ['integrate', 'optimize'],
    challenge: {
      id: 'cap-code-01',
      kind: 'code',
      eyebrow: 'FINAL PROGRAMMING 01 • CALCULUS + ROOT SOLVER',
      prompt:
        '1) Use `scipy.integrate.quad` to integrate velocity `v(t) = 6 * t` over `[0, 4]` and store it in `displacement` (`48.0`).\n2) Use `scipy.optimize.root` starting at `x0 = 5.0` to solve `t**2 - displacement = 0` and store the float root in `time_at_root`.',
      starterCode: `from scipy.integrate import quad
from scipy.optimize import root

# TODO: compute displacement via quad, then solve t**2 - displacement = 0 via root
displacement = 0.0
time_at_root = 0.0

print("Displacement:", displacement, "Root:", round(time_at_root, 4))`,
      verifyCode: `import math
assert abs(float(displacement) - 48.0) < 1e-6, f"Expected displacement == 48.0, got {displacement}"
assert abs(float(time_at_root) - math.sqrt(48.0)) < 1e-5, f"Expected sqrt(48), got {time_at_root}"`,
      hints: [
        'Integrate with `displacement, _ = quad(lambda t: 6 * t, 0, 4)`.',
        'Then run `res = root(lambda t: t**2 - displacement, 5.0)`.',
        'Set `time_at_root = float(res.x[0])` (~6.9282).',
      ],
      explanation:
        'Integral of `6t` on `[0, 4]` is `3 * 4^2 = 48.0`, and `root` solves `sqrt(48) = 6.9282`.',
      xpReward: 50,
    },
  },
  {
    id: 'cap-code-02',
    section: 'code',
    topicTags: ['sparse', 'csgraph'],
    challenge: {
      id: 'cap-code-02',
      kind: 'code',
      eyebrow: 'FINAL PROGRAMMING 02 • WEIGHTED ROUTING PIPELINE',
      prompt:
        'Build a 4x4 undirected `csr_matrix` `graph` with edge weights `0-1: 3`, `1-2: 4`, `0-2: 12`, `2-3: 2`, run `dijkstra(graph, directed=False, indices=0)`, and assign `cost_to_3 = float(dists[3])`.',
      starterCode: `import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra

# TODO: build weighted adjacency matrix (symmetric), wrap in csr_matrix, run dijkstra
graph = None
cost_to_3 = 0.0

print("Cost 0 -> 3:", cost_to_3)`,
      verifyCode: `assert graph is not None and graph.shape == (4, 4), "graph must be 4x4 csr_matrix"
assert abs(float(cost_to_3) - 9.0) < 1e-6, f"Expected shortest cost 9.0 (3+4+2), got {cost_to_3}"`,
      hints: [
        'Set `graph = csr_matrix([[0, 3, 12, 0], [3, 0, 4, 0], [12, 4, 0, 2], [0, 0, 2, 0]])`.',
        'Call `dists = dijkstra(graph, directed=False, indices=0)`.',
        'Optimal route `0 -> 1 -> 2 -> 3` totals `3 + 4 + 2 = 9.0`.',
      ],
      explanation:
        'Wrapping symmetric weights in `csr_matrix` lets `dijkstra` avoid the costly `0-2` shortcut (`12`) and pick `0 -> 1 -> 2 -> 3` (`9.0`).',
      xpReward: 50,
    },
  },
  {
    id: 'cap-code-03',
    section: 'code',
    topicTags: ['linalg'],
    challenge: {
      id: 'cap-code-03',
      kind: 'code',
      eyebrow: 'FINAL PROGRAMMING 03 • MATRIX SOLVE + DETERMINANT',
      prompt:
        'Using `scipy.linalg`, solve `A @ x = b` where `A = [[1, 2], [3, -1]]` and `b = [5, 1]`. Store `x` in `sol` (`[1.0, 2.0]`) and `linalg.det(A)` in `det_val` (`-7.0`).',
      starterCode: `import numpy as np
from scipy import linalg

A = np.array([[1.0, 2.0], [3.0, -1.0]])
b = np.array([5.0, 1.0])

# TODO: compute sol = linalg.solve(A, b) and det_val = float(linalg.det(A))
sol = None
det_val = 0.0

print("sol:", sol, "det:", det_val)`,
      verifyCode: `import numpy as _np
assert sol is not None and _np.allclose(sol, [1.0, 2.0], atol=1e-6), f"Expected [1.0, 2.0], got {sol}"
assert abs(float(det_val) - (-7.0)) < 1e-6, f"Expected det -7.0, got {det_val}"`,
      hints: [
        'Use `sol = linalg.solve(A, b)`.',
        'Compute determinant with `det_val = float(linalg.det(A))`.',
        'Check: `(1)(-1) - (2)(3) = -7.0`, and `1 + 2(2) = 5`, `3(1) - 2 = 1`.',
      ],
      explanation:
        '`linalg.solve` computes `[1.0, 2.0]` via LU decomposition, and `det(A) = -7.0` confirms `A` is invertible.',
      xpReward: 50,
    },
  },
  {
    id: 'cap-code-04',
    section: 'code',
    topicTags: ['interpolate', 'stats'],
    challenge: {
      id: 'cap-code-04',
      kind: 'code',
      eyebrow: 'FINAL PROGRAMMING 04 • SPLINE SAMPLING + DESCRIPTIVE STATS',
      prompt:
        'Fit a `CubicSpline` to `x = [0, 1, 2, 3]` and `y = [0, 1, 4, 9]` (`y = x^2`), evaluate `cs` at `[0.5, 1.5, 2.5]` into `samples`, and compute `mean_val = float(stats.describe(samples).mean)`.',
      starterCode: `from scipy.interpolate import CubicSpline
from scipy import stats

x = [0, 1, 2, 3]
y = [0, 1, 4, 9]

# TODO: fit CubicSpline(x, y), sample [0.5, 1.5, 2.5], compute mean_val
samples = None
mean_val = 0.0

print("Samples:", samples, "Mean:", mean_val)`,
      verifyCode: `import numpy as _np
assert samples is not None and _np.allclose(samples, [0.25, 2.25, 6.25], atol=1e-5), f"Unexpected samples: {samples}"
assert abs(float(mean_val) - 2.9166667) < 1e-4, f"Expected mean ~2.9167, got {mean_val}"`,
      hints: [
        'Fit `cs = CubicSpline(x, y)` (default not-a-knot boundary reproduces quadratics/cubics exactly!).',
        'Evaluate `samples = cs([0.5, 1.5, 2.5])`.',
        'Call `mean_val = float(stats.describe(samples).mean)` -> `(0.25 + 2.25 + 6.25) / 3 = 2.9167`.',
      ],
      explanation:
        'Not-a-knot `CubicSpline` recovers `y = x^2` identically at `[0.25, 2.25, 6.25]`, with mean `2.9167`.',
      xpReward: 55,
    },
  },
];
