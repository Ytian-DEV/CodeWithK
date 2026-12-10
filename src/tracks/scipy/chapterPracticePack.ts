import type { LessonBlock } from '@/engine/types';

/**
 * Additional interactive practice blocks appended after each of Chapters 01-10:
 * each chapter receives an Output Tracing exercise, a Fill-in-the-Blank code template,
 * and a hands-on Pyodide programming task.
 */
export const CHAPTER_EXTRA_EXERCISES: Record<string, LessonBlock[]> = {
  'scipy-01': [
    {
      id: 'ch01-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch01-practice-trace',
        kind: 'trace',
        eyebrow: 'PRACTICE DRILL • OUTPUT TRACING',
        prompt: 'Trace what this SciPy + constants snippet prints to STDOUT:',
        codeSnippet: `from scipy import constants

print(int(constants.kilo))
print(int(round(constants.pi)))`,
        expectedOutputs: ['1000\n3'],
        tracePlaceholder: 'Line 1\nLine 2',
        hints: [
          '`constants.kilo` is the metric SI prefix 10^3 = 1000.0.',
          '`int(round(3.14159...))` rounds to the nearest integer 3.',
          'Line 1 prints 1000 and Line 2 prints 3.',
        ],
        explanation:
          '`constants.kilo` equals `1000.0`, cast to `1000`, and `int(round(constants.pi))` prints `3`.',
        xpReward: 25,
      },
    },
    {
      id: 'ch01-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch01-practice-blank',
        kind: 'fill-blank',
        eyebrow: 'PRACTICE DRILL • FILL IN THE BLANKS',
        prompt: 'Complete the root-finding snippet using `scipy.optimize.root` to solve `x**2 - 25 = 0`:',
        codeTemplate: `from scipy import {{0}}

res = optimize.{{1}}(lambda x: x**2 - 25, x0=3.0)
print(round(float(res.{{2}}[0]), 1))`,
        blanks: [
          { placeholder: 'submodule', accepted: ['optimize'] },
          { placeholder: 'solver', accepted: ['root'] },
          { placeholder: 'attr', accepted: ['x'] },
        ],
        hints: [
          'Root-finding solvers belong to the `optimize` submodule.',
          'Call `optimize.root(...)` to solve a nonlinear equation f(x) = 0.',
          'The solved coordinate array lives on `res.x`.',
        ],
        explanation:
          '`from scipy import optimize` + `optimize.root(...)` stores the solution array inside `res.x`.',
        xpReward: 30,
      },
    },
    {
      id: 'ch01-extra-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch01-practice-code',
        kind: 'code',
        eyebrow: 'PRACTICE LAB • PYODIDE PROGRAMMING',
        prompt:
          'Use `scipy.optimize.root` starting at `x0 = 4.0` to solve `x**2 - 81 = 0` and assign the scalar float root to `ans`.',
        starterCode: `from scipy.optimize import root

# TODO: find the positive root of x**2 - 81 = 0 starting at 4.0
ans = 0.0

print("Solved root:", ans)`,
        verifyCode: `assert abs(float(ans) - 9.0) < 1e-6, f"Expected ~9.0, got {ans}"`,
        hints: [
          'Call `res = root(lambda x: x**2 - 81, 4.0)`.',
          'Access the 1-element array via `res.x[0]`.',
          'Set `ans = float(root(lambda x: x**2 - 81, 4.0).x[0])`.',
        ],
        explanation:
          'Starting at `x0 = 4.0`, `root` converges smoothly to `x = 9.0`.',
        xpReward: 35,
      },
    },
  ],

  'scipy-02': [
    {
      id: 'ch02-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch02-practice-trace',
        kind: 'trace',
        eyebrow: 'PRACTICE DRILL • OUTPUT TRACING',
        prompt: 'Trace this submodule inspection snippet using `hasattr`:',
        codeSnippet: `from scipy import constants

names = [n for n in ("mile", "inch", "nope") if hasattr(constants, n)]
print(len(names))
print(names[0])`,
        expectedOutputs: ['2\nmile'],
        tracePlaceholder: 'Line 1\nLine 2',
        hints: [
          'Check which strings are valid length units on `scipy.constants`.',
          '`mile` and `inch` exist on `constants`, while `nope` does not.',
          '`len(names)` is `2` and `names[0]` is `mile`.',
        ],
        explanation:
          '`hasattr` filters out `"nope"`, leaving `["mile", "inch"]` of length `2`.',
        xpReward: 25,
      },
    },
    {
      id: 'ch02-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch02-practice-blank',
        kind: 'fill-blank',
        eyebrow: 'PRACTICE DRILL • FILL IN THE BLANKS',
        prompt:
          'Fill in the blanks to import `constants` from `scipy` and inspect `hour` and `day` conversion constants:',
        codeTemplate: `from {{0}} import {{1}}

vals = (constants.{{2}}, constants.day)
print(round(vals[1] / vals[0], 1))`,
        blanks: [
          { placeholder: 'package', accepted: ['scipy'] },
          { placeholder: 'submodule', accepted: ['constants'] },
          { placeholder: 'unit', accepted: ['hour'] },
        ],
        hints: [
          'Top-level package name is `scipy`.',
          'Import the physical & unit constants module `constants`.',
          '24 hours per day means comparing `constants.hour` and `constants.day`.',
        ],
        explanation:
          '`constants.day / constants.hour` evaluates `86400.0 / 3600.0 = 24.0`.',
        xpReward: 30,
      },
    },
    {
      id: 'ch02-extra-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch02-practice-code',
        kind: 'code',
        eyebrow: 'PRACTICE LAB • PYODIDE PROGRAMMING',
        prompt:
          'Import `constants` from `scipy` and compute `minutes_in_day` by dividing `constants.day` by `constants.minute` as a float.',
        starterCode: `from scipy import constants

# TODO: compute how many minutes are in one day using constants.day and constants.minute
minutes_in_day = 0.0

print("Minutes in day:", minutes_in_day)`,
        verifyCode: `assert abs(float(minutes_in_day) - 1440.0) < 1e-6, f"Expected 1440.0, got {minutes_in_day}"`,
        hints: [
          'Both `constants.day` (86400) and `constants.minute` (60) are in SI seconds.',
          'Divide `constants.day / constants.minute`.',
          'Assign `minutes_in_day = float(constants.day / constants.minute)`.',
        ],
        explanation:
          'Since all `scipy.constants` time units resolve to seconds, `day / minute = 86400 / 60 = 1440.0`.',
        xpReward: 35,
      },
    },
  ],

  'scipy-03': [
    {
      id: 'ch03-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch03-practice-trace',
        kind: 'trace',
        eyebrow: 'PRACTICE DRILL • OUTPUT TRACING',
        prompt: 'Trace the difference between SI decimal `kilo` and IEC binary `kibi`:',
        codeSnippet: `from scipy import constants

print(int(constants.kilo))
print(int(constants.kibi))`,
        expectedOutputs: ['1000\n1024'],
        tracePlaceholder: 'Line 1\nLine 2',
        hints: [
          '`kilo` is 10^3 in metric units.',
          '`kibi` is 2^10 in binary units.',
          'Output is `1000` on line 1 and `1024` on line 2.',
        ],
        explanation:
          'Metric `kilo = 1000`, whereas binary IEC `kibi = 1024`.',
        xpReward: 25,
      },
    },
    {
      id: 'ch03-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch03-practice-blank',
        kind: 'fill-blank',
        eyebrow: 'PRACTICE DRILL • FILL IN THE BLANKS',
        prompt:
          'Complete the unit calculation for 2 **mebibytes** (binary `mebi`) and the **metric tera** multiplier (`tera`):',
        codeTemplate: `from scipy import constants

two_mib = 2 * constants.{{0}}
one_tb = constants.{{1}}
print(int(two_mib), int(one_tb))`,
        blanks: [
          { placeholder: 'binary_mb', accepted: ['mebi'] },
          { placeholder: 'metric_tb', accepted: ['tera'] },
        ],
        hints: [
          'Binary megabyte = 2^20 = `constants.mebi`.',
          'Decimal terabyte = 10^12 = `constants.tera`.',
          'Fill `mebi` in blank 1 and `tera` in blank 2.',
        ],
        explanation:
          '`constants.mebi` is `1024**2` and `constants.tera` is `10**12`.',
        xpReward: 30,
      },
    },
    {
      id: 'ch03-extra-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch03-practice-code',
        kind: 'code',
        eyebrow: 'PRACTICE LAB • PYODIDE PROGRAMMING',
        prompt:
          'Convert `5` standard atmospheres (`constants.atm`) into bars (`constants.bar`) and assign the result to `pressure_bar`.',
        starterCode: `from scipy import constants

# TODO: convert 5 atmospheres to bars using constants.atm and constants.bar
pressure_bar = 0.0

print("5 atm in bar:", round(pressure_bar, 5))`,
        verifyCode: `assert abs(float(pressure_bar) - 5.06625) < 1e-5, f"Expected ~5.06625, got {pressure_bar}"`,
        hints: [
          '`5 * constants.atm` gives the pressure in Pascals (SI).',
          'Divide by `constants.bar` (100,000 Pa) to express the pressure in bars.',
          'Set `pressure_bar = (5 * constants.atm) / constants.bar`.',
        ],
        explanation:
          '1 atm = 101,325 Pa and 1 bar = 100,000 Pa, so `5 * atm / bar = 5.06625` bar.',
        xpReward: 35,
      },
    },
  ],

  'scipy-04': [
    {
      id: 'ch04-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch04-practice-trace',
        kind: 'trace',
        eyebrow: 'PRACTICE DRILL • OUTPUT TRACING',
        prompt: 'Trace the minimum coordinate and objective value found by BFGS:',
        codeSnippet: `from scipy.optimize import minimize

res = minimize(lambda x: (x - 3)**2 + 5, x0=0.0, method='BFGS')
print(round(float(res.x[0]), 1))
print(round(float(res.fun), 1))`,
        expectedOutputs: ['3.0\n5.0', '3\n5'],
        tracePlaceholder: 'Line 1\nLine 2',
        hints: [
          'The parabola `(x - 3)^2 + 5` reaches its vertex where `(x - 3) = 0`.',
          'At `x = 3.0`, the objective value `res.fun` is `0 + 5 = 5.0`.',
          'Line 1 prints `3.0` and Line 2 prints `5.0`.',
        ],
        explanation:
          '`res.x[0]` converges to `3.0` and `res.fun` evaluates the objective at that minimum (`5.0`).',
        xpReward: 30,
      },
    },
    {
      id: 'ch04-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch04-practice-blank',
        kind: 'fill-blank',
        eyebrow: 'PRACTICE DRILL • FILL IN THE BLANKS',
        prompt:
          'Complete the `minimize` call using BFGS and check the boolean convergence flag `res.success`:',
        codeTemplate: `from scipy.optimize import {{0}}

res = minimize(lambda x: (x - 4)**2, x0=0.0, method={{1}})
print(res.{{2}})`,
        blanks: [
          { placeholder: 'function', accepted: ['minimize'] },
          { placeholder: "'BFGS'", accepted: ["'BFGS'", '"BFGS"'] },
          { placeholder: 'flag', accepted: ['success'] },
        ],
        hints: [
          'Unconstrained optimization uses `minimize`.',
          "Pass `method='BFGS'` (with quotes) as the optimization solver.",
          'The boolean convergence indicator on `OptimizeResult` is `.success`.',
        ],
        explanation:
          "`minimize(..., method='BFGS')` sets `res.success = True` upon convergence.",
        xpReward: 30,
      },
    },
    {
      id: 'ch04-extra-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch04-practice-code',
        kind: 'code',
        eyebrow: 'PRACTICE LAB • PYODIDE PROGRAMMING',
        prompt:
          "Use `minimize` with `method='BFGS'` starting at `x0 = 0.0` to minimize `(x - 7)**2 + 12`. Assign `x_min` and `f_min` as floats.",
        starterCode: `from scipy.optimize import minimize

def obj(x):
    return (x[0] - 7)**2 + 12

# TODO: run minimize(obj, [0.0], method='BFGS') and extract x_min and f_min
x_min = 0.0
f_min = 0.0

print("x_min:", x_min, "f_min:", f_min)`,
        verifyCode: `assert abs(float(x_min) - 7.0) < 1e-4, f"Expected x_min ~7.0, got {x_min}"
assert abs(float(f_min) - 12.0) < 1e-4, f"Expected f_min ~12.0, got {f_min}"`,
        hints: [
          "`res = minimize(obj, [0.0], method='BFGS')`",
          'Extract `x_min = float(res.x[0])` and `f_min = float(res.fun)`.',
          'At `x = 7.0`, `(7 - 7)^2 + 12 = 12.0`.',
        ],
        explanation:
          'BFGS descends the quadratic bowl to `x_min = 7.0` with minimum objective `f_min = 12.0`.',
        xpReward: 40,
      },
    },
  ],

  'scipy-05': [
    {
      id: 'ch05-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch05-practice-trace',
        kind: 'trace',
        eyebrow: 'PRACTICE DRILL • OUTPUT TRACING',
        prompt: 'Trace `nnz` (stored nonzeros) and sum of stored `.data` in this `csr_matrix`:',
        codeSnippet: `import numpy as np
from scipy.sparse import csr_matrix

A = np.array([[0, 5, 0], [0, 0, 8], [2, 0, 0]])
S = csr_matrix(A)
print(S.nnz)
print(int(S.data.sum()))`,
        expectedOutputs: ['3\n15'],
        tracePlaceholder: 'Line 1\nLine 2',
        hints: [
          'Count how many entries in A are non-zero (`5`, `8`, `2`).',
          '`S.data` contains only those stored non-zero values `[5, 8, 2]`.',
          'Line 1 prints `3` and Line 2 prints `5 + 8 + 2 = 15`.',
        ],
        explanation:
          'Only the 3 non-zero elements `(5, 8, 2)` are stored in `S.data`, summing to `15`.',
        xpReward: 30,
      },
    },
    {
      id: 'ch05-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch05-practice-blank',
        kind: 'fill-blank',
        eyebrow: 'PRACTICE DRILL • FILL IN THE BLANKS',
        prompt:
          'Complete the CSR sparse cleanup and convert the result to Compressed Sparse Column (CSC):',
        codeTemplate: `from scipy.sparse import {{0}}

M = csr_matrix([[1, 0], [0, 0]])
M.{{1}}()
csc = M.{{2}}()`,
        blanks: [
          { placeholder: 'matrix_cls', accepted: ['csr_matrix'] },
          { placeholder: 'cleanup_fn', accepted: ['eliminate_zeros'] },
          { placeholder: 'convert_fn', accepted: ['tocsc'] },
        ],
        hints: [
          'Import `csr_matrix` from `scipy.sparse`.',
          'Call `M.eliminate_zeros()` to prune explicit zero entries in-place.',
          'Convert CSR -> CSC using `M.tocsc()`.',
        ],
        explanation:
          '`eliminate_zeros()` strips zero entries cleanly and `.tocsc()` converts format to CSC.',
        xpReward: 30,
      },
    },
    {
      id: 'ch05-extra-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch05-practice-code',
        kind: 'code',
        eyebrow: 'PRACTICE LAB • PYODIDE PROGRAMMING',
        prompt:
          'Convert `[[0, 3, 0], [4, 0, 0], [0, 0, 5]]` into a `csr_matrix` named `M`, then compute `nonzero_count = int(M.count_nonzero())` and `diag_sum = int(M.diagonal().sum())`.',
        starterCode: `from scipy.sparse import csr_matrix

arr = [[0, 3, 0], [4, 0, 0], [0, 0, 5]]
# TODO: build M, nonzero_count, and diag_sum
M = None
nonzero_count = 0
diag_sum = 0

print("nnz:", nonzero_count, "diag_sum:", diag_sum)`,
        verifyCode: `assert M is not None and nonzero_count == 3, f"Expected nonzero_count == 3, got {nonzero_count}"
assert diag_sum == 5, f"Expected diag_sum == 5, got {diag_sum}"`,
        hints: [
          'Create `M = csr_matrix(arr)`.',
          'Call `M.count_nonzero()` for exact non-zeros and `M.diagonal()` for `[0, 0, 5]`.',
          'The main diagonal entries are `(0, 0, 5)`, so `diag_sum == 5`.',
        ],
        explanation:
          '`csr_matrix(arr)` stores 3 non-zeros `(3, 4, 5)` and `.diagonal()` returns `[0, 0, 5]`.',
        xpReward: 35,
      },
    },
  ],

  'scipy-06': [
    {
      id: 'ch06-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch06-practice-trace',
        kind: 'trace',
        eyebrow: 'PRACTICE DRILL • OUTPUT TRACING',
        prompt: 'Trace Dijkstra shortest-path distance from node `0` to node `2`:',
        codeSnippet: `import numpy as np
from scipy.sparse.csgraph import dijkstra

G = np.array([
    [0, 2, 10],
    [2, 0, 3],
    [10, 3, 0],
])
dist = dijkstra(G, directed=False, indices=0)
print(int(dist[2]))`,
        expectedOutputs: ['5'],
        tracePlaceholder: 'Integer distance',
        hints: [
          'Direct edge `0 -> 2` costs `10`. Can going through node `1` beat that?',
          'Path `0 -> 1 -> 2` costs `2 + 3`.',
          '`2 + 3 = 5`, so `int(dist[2])` prints `5`.',
        ],
        explanation:
          'Dijkstra picks the two-hop path `0 -> 1 -> 2` with total weight `2 + 3 = 5 < 10`.',
        xpReward: 30,
      },
    },
    {
      id: 'ch06-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch06-practice-blank',
        kind: 'fill-blank',
        eyebrow: 'PRACTICE DRILL • FILL IN THE BLANKS',
        prompt:
          'Complete the call to count undirected connected components in graph `G`:',
        codeTemplate: `from scipy.sparse.{{0}} import {{1}}

n_comp, labels = connected_components(G, directed={{2}})`,
        blanks: [
          { placeholder: 'module', accepted: ['csgraph'] },
          { placeholder: 'function', accepted: ['connected_components'] },
          { placeholder: 'bool', accepted: ['False'] },
        ],
        hints: [
          'Sparse graph routines live under `scipy.sparse.csgraph`.',
          'Use `connected_components` to count islands in the graph.',
          'For an undirected graph, pass `directed=False`.',
        ],
        explanation:
          '`connected_components(G, directed=False)` returns `(count, component_labels)`.',
        xpReward: 30,
      },
    },
    {
      id: 'ch06-extra-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch06-practice-code',
        kind: 'code',
        eyebrow: 'PRACTICE LAB • PYODIDE PROGRAMMING',
        prompt:
          'Use `scipy.sparse.csgraph.bellman_ford(G, directed=False, indices=0)` on the 4-node graph `G` below and store the shortest distance to node `3` in `shortest_to_3`.',
        starterCode: `import numpy as np
from scipy.sparse.csgraph import bellman_ford

G = np.array([
    [0, 1, 0, 10],
    [1, 0, 2, 0],
    [0, 2, 0, 3],
    [10, 0, 3, 0],
])

# TODO: compute dist via bellman_ford and set shortest_to_3 = float(dist[3])
shortest_to_3 = 0.0

print("Shortest 0 -> 3:", shortest_to_3)`,
        verifyCode: `assert abs(float(shortest_to_3) - 6.0) < 1e-6, f"Expected 6.0, got {shortest_to_3}"`,
        hints: [
          'Call `dist = bellman_ford(G, directed=False, indices=0)`.',
          'Check paths: direct `0->3` is `10`, while `0->1->2->3` is `1 + 2 + 3 = 6`.',
          'Set `shortest_to_3 = float(dist[3])`.',
        ],
        explanation:
          '`bellman_ford` finds `0 -> 1 -> 2 -> 3` with distance `1 + 2 + 3 = 6.0`.',
        xpReward: 40,
      },
    },
  ],

  'scipy-07': [
    {
      id: 'ch07-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch07-practice-trace',
        kind: 'trace',
        eyebrow: 'PRACTICE DRILL • OUTPUT TRACING',
        prompt: 'Trace Euclidean vs. Manhattan (cityblock) distances between `(0, 0)` and `(3, 4)`:',
        codeSnippet: `from scipy.spatial.distance import cityblock, euclidean

p, q = (0, 0), (3, 4)
print(round(float(euclidean(p, q)), 1))
print(int(cityblock(p, q)))`,
        expectedOutputs: ['5.0\n7', '5\n7'],
        tracePlaceholder: 'Line 1\nLine 2',
        hints: [
          'Euclidean distance for a 3-4-5 right triangle is sqrt(3^2 + 4^2) = 5.0.',
          'Cityblock (L1) distance is `|3 - 0| + |4 - 0|`.',
          'Line 1 prints `5.0`, Line 2 prints `7`.',
        ],
        explanation:
          'L2 Euclidean distance is `5.0` and L1 Manhattan distance is `3 + 4 = 7`.',
        xpReward: 25,
      },
    },
    {
      id: 'ch07-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch07-practice-blank',
        kind: 'fill-blank',
        eyebrow: 'PRACTICE DRILL • FILL IN THE BLANKS',
        prompt:
          'Complete the `KDTree` snippet to index 2D points and find the nearest neighbor to `[1, 1]`:',
        codeTemplate: `from scipy.spatial import {{0}}

tree = KDTree([[0, 0], [5, 5], [1, 2]])
dist, idx = tree.{{1}}([1, 1])`,
        blanks: [
          { placeholder: 'class_name', accepted: ['KDTree'] },
          { placeholder: 'method', accepted: ['query'] },
        ],
        hints: [
          'The spatial search structure in `scipy.spatial` is `KDTree`.',
          'Nearest-neighbor lookup uses `.query(point)`.',
          'Nearest neighbor of `[1, 1]` is `[1, 2]` at index `2` with distance `1.0`.',
        ],
        explanation:
          '`KDTree(pts).query(target)` returns `(distance, index)` of the closest point.',
        xpReward: 30,
      },
    },
    {
      id: 'ch07-extra-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch07-practice-code',
        kind: 'code',
        eyebrow: 'PRACTICE LAB • PYODIDE PROGRAMMING',
        prompt:
          'Build a `KDTree` from `[[0, 0], [2, 1], [6, 6]]` and query `[2, 2]`. Assign `nearest_dist = float(d)` and `nearest_idx = int(i)`.',
        starterCode: `from scipy.spatial import KDTree

pts = [[0, 0], [2, 1], [6, 6]]
# TODO: construct KDTree(pts), query [2, 2], assign nearest_dist and nearest_idx
nearest_dist = 0.0
nearest_idx = -1

print("Nearest idx:", nearest_idx, "dist:", nearest_dist)`,
        verifyCode: `assert nearest_idx == 1, f"Expected index 1 ([2, 1]), got {nearest_idx}"
assert abs(float(nearest_dist) - 1.0) < 1e-6, f"Expected distance 1.0, got {nearest_dist}"`,
        hints: [
          'Create `tree = KDTree(pts)`.',
          'Unpack `d, i = tree.query([2, 2])`.',
          'Closest point to `[2, 2]` is `[2, 1]` at index `1`, distance `1.0`.',
        ],
        explanation:
          '`tree.query([2, 2])` identifies index `1` (`[2, 1]`) at Euclidean distance `1.0`.',
        xpReward: 35,
      },
    },
  ],

  'scipy-08': [
    {
      id: 'ch08-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch08-practice-trace',
        kind: 'trace',
        eyebrow: 'PRACTICE DRILL • OUTPUT TRACING',
        prompt: 'Trace the shape and sum after saving and loading with `squeeze_me=True`:',
        codeSnippet: `import io
import numpy as np
from scipy import io as sio

buf = io.BytesIO()
sio.savemat(buf, {"v": np.array([10, 20, 30])})
buf.seek(0)
d = sio.loadmat(buf, squeeze_me=True)
print(d["v"].shape)
print(int(d["v"].sum()))`,
        expectedOutputs: ['(3,)\n60'],
        tracePlaceholder: 'Line 1\nLine 2',
        hints: [
          'Without `squeeze_me=True`, `.mat` arrays load as `(1, 3)`, but `squeeze_me=True` collapses unit axes.',
          'Squeezing `(1, 3)` produces a 1D array of shape `(3,)`.',
          'Line 1 prints `(3,)` and Line 2 prints `10 + 20 + 30 = 60`.',
        ],
        explanation:
          '`squeeze_me=True` removes MATLAB’s singleton row dimension, restoring shape `(3,)` and sum `60`.',
        xpReward: 30,
      },
    },
    {
      id: 'ch08-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch08-practice-blank',
        kind: 'fill-blank',
        eyebrow: 'PRACTICE DRILL • FILL IN THE BLANKS',
        prompt:
          'Fill in the blanks to serialize a dictionary to a `.mat` buffer and deserialize it as 1D arrays:',
        codeTemplate: `sio.{{0}}(buf, {"arr": vec})
buf.seek(0)
loaded = sio.{{1}}(buf, {{2}}=True)`,
        blanks: [
          { placeholder: 'save_fn', accepted: ['savemat'] },
          { placeholder: 'load_fn', accepted: ['loadmat'] },
          { placeholder: 'kwarg', accepted: ['squeeze_me'] },
        ],
        hints: [
          '`scipy.io.savemat` writes dictionaries to `.mat` streams or files.',
          '`scipy.io.loadmat` reads `.mat` data back into Python.',
          'Pass `squeeze_me=True` to collapse singleton dimensions.',
        ],
        explanation:
          '`savemat` + `loadmat(..., squeeze_me=True)` performs clean in-memory `.mat` round-trips.',
        xpReward: 30,
      },
    },
    {
      id: 'ch08-extra-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch08-practice-code',
        kind: 'code',
        eyebrow: 'PRACTICE LAB • PYODIDE PROGRAMMING',
        prompt:
          'Save `{"scores": np.array([15, 25, 40])}` to an `io.BytesIO()` buffer with `sio.savemat`, rewind with `buf.seek(0)`, load with `sio.loadmat(buf, squeeze_me=True)`, and store `reloaded_sum = int(loaded["scores"].sum())`.',
        starterCode: `import io
import numpy as np
from scipy import io as sio

buf = io.BytesIO()
# TODO: savemat -> seek(0) -> loadmat(buf, squeeze_me=True) -> reloaded_sum
reloaded_sum = 0

print("Reloaded sum:", reloaded_sum)`,
        verifyCode: `assert reloaded_sum == 80, f"Expected 80, got {reloaded_sum}"`,
        hints: [
          'Call `sio.savemat(buf, {"scores": np.array([15, 25, 40])})` then `buf.seek(0)`.',
          'Read back via `loaded = sio.loadmat(buf, squeeze_me=True)`.',
          'Compute `reloaded_sum = int(loaded["scores"].sum())`.',
        ],
        explanation:
          'The `.mat` binary round-trip preserves `[15, 25, 40]`, summing to `80`.',
        xpReward: 35,
      },
    },
  ],

  'scipy-09': [
    {
      id: 'ch09-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch09-practice-trace',
        kind: 'trace',
        eyebrow: 'PRACTICE DRILL • OUTPUT TRACING',
        prompt: 'Trace the linearly interpolated values returned by `interp1d`:',
        codeSnippet: `from scipy.interpolate import interp1d

f = interp1d([0, 2, 4], [0, 10, 20])
print(round(float(f(1)), 1))
print(round(float(f(3)), 1))`,
        expectedOutputs: ['5.0\n15.0', '5\n15'],
        tracePlaceholder: 'Line 1\nLine 2',
        hints: [
          'By default `interp1d` uses piecewise linear interpolation (`y = 5*x` here).',
          'Evaluate at `x = 1` (midpoint of `[0, 2]`) and `x = 3` (midpoint of `[2, 4]`).',
          'Line 1 prints `5.0` and Line 2 prints `15.0`.',
        ],
        explanation:
          'The line through `(0, 0), (2, 10), (4, 20)` maps `1 -> 5.0` and `3 -> 15.0`.',
        xpReward: 25,
      },
    },
    {
      id: 'ch09-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch09-practice-blank',
        kind: 'fill-blank',
        eyebrow: 'PRACTICE DRILL • FILL IN THE BLANKS',
        prompt:
          'Complete the smooth `CubicSpline` interpolation over `x = [0, 1, 2]`, `y = [0, 1, 4]`:',
        codeTemplate: `from scipy.interpolate import {{0}}

cs = CubicSpline([0, 1, 2], [0, 1, 4])
y_half = float({{1}}(0.5))`,
        blanks: [
          { placeholder: 'spline_cls', accepted: ['CubicSpline'] },
          { placeholder: 'callable', accepted: ['cs'] },
        ],
        hints: [
          'Import the C2-continuous spline interpolator `CubicSpline`.',
          'Invoke the spline object `cs(0.5)` like a regular function.',
          'Blanks are `CubicSpline` and `cs`.',
        ],
        explanation:
          '`CubicSpline` returns a callable `PPoly` object that evaluates smoothly at `cs(0.5) = 0.25`.',
        xpReward: 30,
      },
    },
    {
      id: 'ch09-extra-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch09-practice-code',
        kind: 'code',
        eyebrow: 'PRACTICE LAB • PYODIDE PROGRAMMING',
        prompt:
          'Use `scipy.interpolate.interp1d` mapping Celsius `[0, 100]` to Fahrenheit `[32, 212]`, then evaluate `f_25 = float(fn(25))`.',
        starterCode: `from scipy.interpolate import interp1d

# TODO: build fn = interp1d([0, 100], [32, 212]) and compute f_25
f_25 = 0.0

print("25C in F:", f_25)`,
        verifyCode: `assert abs(float(f_25) - 77.0) < 1e-6, f"Expected 77.0, got {f_25}"`,
        hints: [
          'Build `fn = interp1d([0, 100], [32, 212])`.',
          '25 is one-quarter of the way from 0 to 100: `32 + 0.25 * 180 = 77.0`.',
          'Assign `f_25 = float(fn(25))`.',
        ],
        explanation:
          'Linear interpolation between freezing `(0, 32)` and boiling `(100, 212)` gives `77.0°F` at `25°C`.',
        xpReward: 35,
      },
    },
  ],

  'scipy-10': [
    {
      id: 'ch10-trace-block',
      type: 'challenge',
      challenge: {
        id: 'ch10-practice-trace',
        kind: 'trace',
        eyebrow: 'PRACTICE DRILL • OUTPUT TRACING',
        prompt: 'Trace `nobs` and `mean` from `scipy.stats.describe`:',
        codeSnippet: `from scipy import stats

res = stats.describe([2, 4, 6, 8])
print(res.nobs)
print(round(float(res.mean), 1))`,
        expectedOutputs: ['4\n5.0', '4\n5'],
        tracePlaceholder: 'Line 1\nLine 2',
        hints: [
          '`res.nobs` is the number of observations in `[2, 4, 6, 8]`.',
          '`res.mean` is `(2 + 4 + 6 + 8) / 4`.',
          'Line 1 prints `4` and Line 2 prints `5.0`.',
        ],
        explanation:
          '`describe` counts `nobs = 4` elements with arithmetic mean `(2+4+6+8)/4 = 5.0`.',
        xpReward: 25,
      },
    },
    {
      id: 'ch10-blank-block',
      type: 'challenge',
      challenge: {
        id: 'ch10-practice-blank',
        kind: 'fill-blank',
        eyebrow: 'PRACTICE DRILL • FILL IN THE BLANKS',
        prompt:
          'Complete the independent two-sample t-test and threshold check at `alpha = 0.05`:',
        codeTemplate: `from scipy import {{0}}

stat, p_val = stats.{{1}}(group_a, group_b)
is_sig = bool(p_val < {{2}})`,
        blanks: [
          { placeholder: 'module', accepted: ['stats'] },
          { placeholder: 'test_fn', accepted: ['ttest_ind'] },
          { placeholder: 'alpha', accepted: ['0.05'] },
        ],
        hints: [
          'Hypothesis tests live inside `scipy.stats`.',
          'Two-sample Student t-test for independent groups is `ttest_ind`.',
          'The standard significance cutoff specified in the prompt is `0.05`.',
        ],
        explanation:
          '`stats.ttest_ind(a, b)` tests equal means; `p_val < 0.05` rejects the null hypothesis at 5%.',
        xpReward: 30,
      },
    },
    {
      id: 'ch10-extra-code-block',
      type: 'challenge',
      challenge: {
        id: 'ch10-practice-code',
        kind: 'code',
        eyebrow: 'PRACTICE LAB • PYODIDE PROGRAMMING',
        prompt:
          'Run `stats.ttest_ind([10, 11, 10, 12], [20, 21, 19, 22])` and store the two-sided p-value in `p_value = float(res.pvalue)`.',
        starterCode: `from scipy import stats

a = [10, 11, 10, 12]
b = [20, 21, 19, 22]

# TODO: compute ttest_ind(a, b) and assign p_value = float(res.pvalue)
p_value = 1.0

print("p-value:", p_value)`,
        verifyCode: `assert 0.0 < float(p_value) < 0.001, f"Expected p_value << 0.001, got {p_value}"`,
        hints: [
          'Call `res = stats.ttest_ind(a, b)`.',
          'Extract `.pvalue` from the returned `TtestResult` object.',
          'Since group `b` is ~10 units above `a` with tiny variance, `p_value` is well below `0.001`.',
        ],
        explanation:
          'Means `10.75` vs `20.5` yield a large negative t-statistic and a statistically significant `p_value < 0.001`.',
        xpReward: 35,
      },
    },
  ],
};
