import type { LessonChapter } from '@/engine/types';

export const CH07_SPATIAL_DATA: LessonChapter = {
  id: 'scipy-07',
  trackId: 'scipy',
  order: 7,
  slug: 'spatial-data',
  title: 'Spatial Data',
  subtitle: 'Computational geometry in scipy.spatial: Delaunay triangulation, ConvexHull, KDTree, and distance metrics.',
  estimatedMinutes: 14,
  visualizerId: 'spatial',
  starterLabCode: `import numpy as np
from scipy.spatial import ConvexHull, KDTree
from scipy.spatial.distance import euclidean, cityblock

points = np.array([[2, 2], [4, 8], [8, 7], [8, 2], [5, 4]])
hull = ConvexHull(points)
tree = KDTree(points)
dist, idx = tree.query([5.2, 4.3])

print("Convex hull vertex indices:", hull.vertices)
print("Nearest point index:", idx, "| Euclidean dist:", round(float(dist), 3))
print("Cityblock (0 -> 4):", cityblock(points[0], points[4]))`,
  blocks: [
    {
      id: 'ch07-concept',
      type: 'concept',
      title: 'Fast Geometric Queries Across Point Clouds',
      body: [
        'Scanning every point with an `O(N)` brute-force loop breaks down as datasets grow. `scipy.spatial` wraps QHull and balanced binary trees so nearest-neighbor lookups, triangulations, and enclosing boundaries run smoothly.',
        '`scipy.spatial.distance` also standardizes pairwise metrics (`euclidean`, `cityblock`, `cosine`, `hamming`) across coordinate vectors.',
      ],
      bullets: [
        '`Delaunay(points)` — Partitions 2D points into triangles whose circumcircles enclose no other points',
        '`ConvexHull(points)` — Smallest convex polygon (in 2D) enclosing every point (`hull.vertices`)',
        '`KDTree(points).query(target)` — Sub-linear nearest-neighbor search returning `(distance, index)`',
        '`euclidean` (L2 straight line) vs `cityblock` (L1 grid taxicab distance) vs `cosine` (angle dissimilarity)',
      ],
    },
    {
      id: 'ch07-viz',
      type: 'visualizer',
      visualizerId: 'spatial',
      title: 'Convex Hull & KDTree Spatial Lab',
    },
    {
      id: 'ch07-refresher',
      type: 'refresher',
      label: 'GEOMETRY RULE • EUCLIDEAN VS CITYBLOCK',
      title: 'L2 Straight Line vs. L1 Grid Steps',
      body: 'Given two 2D points `(x1, y1)` and `(x2, y2)`, Euclidean distance computes `sqrt((x1-x2)^2 + (y1-y2)^2)` while Cityblock (Manhattan) computes `|x1-x2| + |y1-y2|`.',
      code: 'euclidean((1, 0), (4, 4))  # 5.0\ncityblock((1, 0), (4, 4))  # |1-4| + |0-4| = 7',
    },
    {
      id: 'ch07-mcq',
      type: 'challenge',
      challenge: {
        id: 'ch07-distance-metric-mcq',
        kind: 'mcq',
        eyebrow: 'CHECK INTUITION • DISTANCE METRICS',
        prompt:
          'You are computing the fraction of bits that differ between two binary feature vectors `[True, False, True, True]` and `[False, False, True, False]`. Which `scipy.spatial.distance` function measures that proportion directly?',
        options: [
          'hamming(u, v) — proportion of coordinates where two vectors disagree',
          'cityblock(u, v) — sum of squared coordinates divided by vector length',
          'ConvexHull(u, v) — polygon enclosing both binary arrays',
        ],
        correctOptionIndex: 0,
        hints: [
          'Binary mismatch ratio is named after error-correcting code pioneer Richard Hamming.',
          'Look for a normalized mismatch proportion between `0.0` and `1.0`.',
          '`hamming([1,0,1,1], [0,0,1,0])` returns `2 / 4 = 0.5`.',
        ],
        explanation:
          '`scipy.spatial.distance.hamming` returns the fraction of positions at which two equal-length vectors differ (`2 / 4 = 0.5`).',
        xpReward: 25,
      },
    },
    {
      id: 'ch07-code',
      type: 'challenge',
      challenge: {
        id: 'ch07-kdtree-code',
        kind: 'code',
        eyebrow: 'PYODIDE LAB • KDTREE QUERY & CITYBLOCK',
        prompt:
          'Build `tree = KDTree(pts)` and query `[1.1, 2.2]` to capture `nearest_idx` (as `int`). Also store `manhattan` as `cityblock([1, 2], [4, 6])`.',
        starterCode: `import numpy as np
from scipy.spatial import KDTree
from scipy.spatial.distance import cityblock

pts = np.array([[0, 0], [1, 2], [5, 5]])
tree = KDTree(pts)
dist, idx = tree.query([1.1, 2.2])

nearest_idx = int(idx)
manhattan = float(cityblock([1, 2], [4, 6]))
print("Nearest idx:", nearest_idx, "| Cityblock:", manhattan)`,
        verifyCode: `assert nearest_idx == 1, f"Expected index 1 ([1, 2]), got {nearest_idx}"
assert abs(manhattan - 7.0) < 1e-9, f"Expected 7.0, got {manhattan}"`,
        hints: [
          '`tree.query([1.1, 2.2])` returns `(distance, index)`.',
          'Cast `int(idx)` to ensure standard Python `int` (`[1, 2]` sits at index `1`).',
          '`cityblock([1, 2], [4, 6])` computes `|1 - 4| + |2 - 6| = 3 + 4 = 7`.',
        ],
        explanation:
          '`KDTree.query()` locates `[1, 2]` at index `1` as nearest neighbor, and `cityblock` evaluates the L1 distance `|1-4| + |2-6| = 7`.',
        xpReward: 35,
      },
    },
  ],
};
