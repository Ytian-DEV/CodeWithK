import type { LessonChapter } from '@/engine/types';

export const CH06_GRAPHS: LessonChapter = {
  id: 'scipy-06',
  trackId: 'scipy',
  order: 6,
  slug: 'graphs',
  title: 'SciPy Graphs',
  subtitle: 'Adjacency matrices in scipy.sparse.csgraph: connected components, Dijkstra, Bellman-Ford, and traversals.',
  estimatedMinutes: 15,
  visualizerId: 'graph',
  starterLabCode: `import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components, dijkstra, floyd_warshall

adj = np.array([
    [0, 1, 2],
    [1, 0, 0],
    [2, 0, 0],
])
graph = csr_matrix(adj)
n_comp, labels = connected_components(graph)
dist = dijkstra(graph, directed=False, indices=0)

print("Components:", n_comp, "| Labels:", labels)
print("Shortest distances from 0:", dist)`,
  blocks: [
    {
      id: 'ch06-concept',
      type: 'concept',
      title: 'Graphs Represented as Sparse Adjacency Matrices',
      body: [
        'In `scipy.sparse.csgraph`, an adjacency matrix `A` encodes a graph where entry `A[i, j]` stores the edge weight between node `i` and node `j`, and `0` means no direct edge.',
        'Passing a `csr_matrix` avoids scanning disconnected node pairs (`0`s), letting `dijkstra`, `bellman_ford`, `floyd_warshall`, `depth_first_order`, and `breadth_first_order` scale smoothly to sparse networks.',
      ],
      bullets: [
        '`connected_components(G)` — Returns `(count, component_labels)` across disconnected islands',
        '`dijkstra(G, return_predecessors=True, indices=0)` — Fast non-negative single-source shortest paths',
        '`bellman_ford(G, indices=0)` — Handles negative edge weights (and detects negative cycles)',
        '`floyd_warshall(G)` — All-pairs shortest-path distance matrix in one call',
      ],
    },
    {
      id: 'ch06-viz',
      type: 'visualizer',
      visualizerId: 'graph',
      title: 'Dijkstra & Connected Components Graph Lab',
    },
    {
      id: 'ch06-formula',
      type: 'formula',
      label: 'SOLVER CHOICE • NEGATIVE EDGE WEIGHTS',
      expression: 'weights >= 0  →  dijkstra()     |     negative weights present  →  bellman_ford()',
      explanation:
        'Dijkstra assumes path costs never decrease when extending a path; negative weights break that greedy assumption, so use `bellman_ford()` whenever negative edges exist.',
    },
    {
      id: 'ch06-mcq',
      type: 'challenge',
      challenge: {
        id: 'ch06-dijkstra-weights-mcq',
        kind: 'mcq',
        eyebrow: 'CHECK INTUITION • SHORTEST PATH SOLVERS',
        prompt:
          'Your directed weighted graph contains an edge of weight `-3` (with no negative cycles). Which `scipy.sparse.csgraph` shortest-path routine safely computes shortest distances from node `0`?',
        options: [
          'dijkstra(G, indices=0), because Dijkstra skips negative edges safely',
          'bellman_ford(G, indices=0), because Bellman-Ford relaxes all edges iteratively and supports negative weights',
          'depth_first_order(G, i_start=0), because DFS minimizes edge weights by default',
        ],
        correctOptionIndex: 1,
        hints: [
          'Think about why greedy vertex finalization fails when later edges can subtract distance.',
          'DFS (`depth_first_order`) explores reachability order, not weighted minimum paths.',
          '`bellman_ford()` relaxes all edges `V - 1` times and handles negative edge weights accurately.',
        ],
        explanation:
          '`dijkstra()` rejects or miscomputes graphs with negative weights; `bellman_ford()` relaxes every edge repeatedly to handle negative weights reliably.',
        xpReward: 30,
      },
    },
    {
      id: 'ch06-code',
      type: 'challenge',
      challenge: {
        id: 'ch06-dijkstra-code',
        kind: 'code',
        eyebrow: 'PYODIDE LAB • DIJKSTRA DISTANCE VECTOR',
        prompt:
          'Convert `adj` into a `csr_matrix` and run `dijkstra(..., directed=False, indices=0)`. Store the shortest distance from node `0` to node `2` in `dist_to_2`.',
        starterCode: `import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra

adj = np.array([
    [0, 1, 5],
    [1, 0, 2],
    [5, 2, 0],
])
graph = csr_matrix(adj)
distances = dijkstra(graph, directed=False, indices=0)
dist_to_2 = float(distances[2])
print("Shortest distance 0 -> 2:", dist_to_2)`,
        verifyCode: `assert 'dist_to_2' in globals(), "Define dist_to_2"
assert abs(dist_to_2 - 3.0) < 1e-9, f"Expected path 0->1->2 distance 3.0, got {dist_to_2}"`,
        hints: [
          'Notice the direct edge `0 -> 2` costs `5`, whereas going via node `1` (`0 -> 1 -> 2`) costs `1 + 2 = 3`.',
          'Call `dijkstra(csr_matrix(adj), directed=False, indices=0)`.',
          'Index element `2` of the returned distance array (`float(distances[2])`).',
        ],
        explanation:
          'Dijkstra discovers the cheaper 2-hop route `0 -> 1 -> 2` (`1 + 2 = 3.0`) instead of the direct weight-5 edge.',
        xpReward: 35,
      },
    },
  ],
};
