import type { LessonChapter } from '@/engine/types';

export const CH05_SPARSE_DATA: LessonChapter = {
  id: 'scipy-05',
  trackId: 'scipy',
  order: 5,
  slug: 'sparse-data',
  title: 'Sparse Data',
  subtitle: 'Compress massive zero-heavy matrices with CSR and CSC storage formats and inspect non-zeros.',
  estimatedMinutes: 12,
  visualizerId: 'sparse',
  starterLabCode: `import numpy as np
from scipy.sparse import csr_matrix

arr = np.array([[0, 0, 0], [0, 0, 1], [1, 0, 2]])
mat = csr_matrix(arr)

print("Stored data:", mat.data)
print("Column indices:", mat.indices)
print("Row pointers (indptr):", mat.indptr)
print("Non-zero count:", mat.count_nonzero())`,
  blocks: [
    {
      id: 'ch05-concept',
      type: 'concept',
      title: 'Store Only the Non-Zero Entries',
      body: [
        'Real-world datasets—social graphs, finite-element meshes, recommendation ratings—are mostly zeros (`sparse`). Storing a 100,000 × 100,000 dense matrix in float64 would consume 80 GB of RAM even if only 0.01% of entries are non-zero.',
        '`scipy.sparse` eliminates zero storage. `csr_matrix` (Compressed Sparse Row) excels at fast row slicing and matrix-vector products, whereas `csc_matrix` (Compressed Sparse Column) excels at column slicing.',
      ],
      bullets: [
        '`mat.data` — 1D array of actual non-zero values in row-major order',
        '`mat.indices` — Column index for each stored value in `data`',
        '`mat.indptr` — Cumulative index offsets marking where each row starts and ends in `data`',
        '`mat.eliminate_zeros()` — Prunes explicit zeros left behind after arithmetic updates',
      ],
    },
    {
      id: 'ch05-viz',
      type: 'visualizer',
      visualizerId: 'sparse',
      title: 'Interactive 5×5 CSR Matrix Inspector',
    },
    {
      id: 'ch05-formula',
      type: 'formula',
      label: 'CSR INVARIANT • ROW SLICE LENGTH',
      expression: 'Row r values = data[ indptr[r] : indptr[r + 1] ]',
      explanation:
        'An `R × C` matrix always produces an `indptr` array of length `R + 1`. The difference `indptr[r + 1] - indptr[r]` tells you immediately how many non-zero entries live in row `r`.',
    },
    {
      id: 'ch05-mcq',
      type: 'challenge',
      challenge: {
        id: 'ch05-csr-indptr-mcq',
        kind: 'mcq',
        eyebrow: 'CHECK INTUITION • CSR INTERNALS',
        prompt:
          'For `arr = np.array([[0, 0, 0], [0, 0, 1], [1, 0, 2]])`, what does `csr_matrix(arr).data` contain?',
        options: [
          'The full 9-element flattened matrix including all six zeros',
          'Only the non-zero values `[1, 1, 2]` in row-major order',
          'The count of zeros in each row `[3, 2, 1]`',
        ],
        correctOptionIndex: 1,
        hints: [
          'CSR compresses away zeros completely from `.data`.',
          'Scan row 0 (no non-zeros), row 1 (`1`), then row 2 (`1, 2`).',
          '`.data` stores strictly `[1, 1, 2]`, while `.count_nonzero()` returns `3`.',
        ],
        explanation:
          'In Compressed Sparse Row format, `.data` keeps only non-zero entries row by row (`[1, 1, 2]`), while `.indices` and `.indptr` reconstruct positions.',
        xpReward: 25,
      },
    },
    {
      id: 'ch05-code',
      type: 'challenge',
      challenge: {
        id: 'ch05-csr-clean-code',
        kind: 'code',
        eyebrow: 'PYODIDE LAB • PRUNE EXPLICIT ZEROS',
        prompt:
          'Create `mat = csr_matrix(arr)` from `arr`, call `mat.eliminate_zeros()` and assign `nnz` to `mat.count_nonzero()`, and convert a CSC copy into `csc_mat = mat.tocsc()`.',
        starterCode: `import numpy as np
from scipy.sparse import csr_matrix

arr = np.array([[0, 5, 0], [0, 0, 0], [3, 0, 0]])
mat = csr_matrix(arr)
mat.eliminate_zeros()

nnz = mat.count_nonzero()
csc_mat = mat.tocsc()
print("nnz:", nnz, "| CSC shape:", csc_mat.shape)`,
        verifyCode: `from scipy.sparse import isspmatrix_csc
assert nnz == 2, f"Expected 2 non-zeros, got {nnz}"
assert isspmatrix_csc(csc_mat), "csc_mat must be a CSC sparse matrix via .tocsc()"`,
        hints: [
          'Wrap `arr` with `csr_matrix(arr)`.',
          'Call `mat.eliminate_zeros()` in place, then capture `nnz = mat.count_nonzero()`.',
          'Convert CSR to CSC with `csc_mat = mat.tocsc()`.',
        ],
        explanation:
          '`.eliminate_zeros()` strips redundant explicit zeros after in-place masking, and `.tocsc()` converts row-compressed storage to column-compressed in linear time.',
        xpReward: 35,
      },
    },
  ],
};
