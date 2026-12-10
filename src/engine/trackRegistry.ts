import type { AchievementId } from '@/components/ui/AchievementMedal';

export type RunnerType = 'pyodide' | 'js' | 'mock';
export type TrackStatus = 'live' | 'coming-soon';

export interface ChapterSummary {
  id: string;
  order: number;
  slug: string;
  title: string;
  estimatedMinutes: number;
}

export interface TrackCatalogEntry {
  id: string;
  title: string;
  shortTitle: string;
  tagline: string;
  language: string;
  runnerType: RunnerType;
  moduleCount: number;
  status: TrackStatus;
  accentColor: string;
  chapters: ChapterSummary[];
}

export const SCIPY_CHAPTERS: ChapterSummary[] = [
  { id: 'scipy-01', order: 1, slug: 'intro', title: 'SciPy Intro', estimatedMinutes: 8 },
  { id: 'scipy-02', order: 2, slug: 'getting-started', title: 'Getting Started', estimatedMinutes: 10 },
  { id: 'scipy-03', order: 3, slug: 'constants', title: 'SciPy Constants', estimatedMinutes: 10 },
  { id: 'scipy-04', order: 4, slug: 'optimizers', title: 'SciPy Optimizers', estimatedMinutes: 14 },
  { id: 'scipy-05', order: 5, slug: 'sparse-data', title: 'Sparse Data', estimatedMinutes: 12 },
  { id: 'scipy-06', order: 6, slug: 'graphs', title: 'SciPy Graphs', estimatedMinutes: 15 },
  { id: 'scipy-07', order: 7, slug: 'spatial-data', title: 'Spatial Data', estimatedMinutes: 14 },
  { id: 'scipy-08', order: 8, slug: 'matlab-arrays', title: 'Matlab Arrays', estimatedMinutes: 9 },
  { id: 'scipy-09', order: 9, slug: 'interpolation', title: 'Interpolation', estimatedMinutes: 13 },
  { id: 'scipy-10', order: 10, slug: 'significance-tests', title: 'Significance Tests', estimatedMinutes: 15 },
  { id: 'scipy-11', order: 11, slug: 'user-guide', title: 'SciPy User Guide', estimatedMinutes: 25 },
];

export const TRACK_REGISTRY: TrackCatalogEntry[] = [
  {
    id: 'scipy',
    title: 'SciPy — Scientific Python Lab',
    shortTitle: 'SciPy',
    tagline:
      'Optimizers, sparse CSR matrices, Dijkstra graphs, spatial geometry, splines, significance tests, special functions, integration, linear algebra & FFT.',
    language: 'Python',
    runnerType: 'pyodide',
    moduleCount: 19,
    status: 'live',
    accentColor: '#D9677F',
    chapters: SCIPY_CHAPTERS,
  },
  {
    id: 'python-core',
    title: 'Python Foundations',
    shortTitle: 'Python Core',
    tagline: 'Core syntax, OOP, recursion, generators, and algorithmic thinking.',
    language: 'Python',
    runnerType: 'pyodide',
    moduleCount: 12,
    status: 'coming-soon',
    accentColor: '#7DD3FC',
    chapters: [],
  },
  {
    id: 'numpy',
    title: 'NumPy Array Computing',
    shortTitle: 'NumPy Labs',
    tagline: 'Vectorized ndarrays, broadcasting geometry, and linear algebra labs.',
    language: 'Python • Data',
    runnerType: 'pyodide',
    moduleCount: 10,
    status: 'coming-soon',
    accentColor: '#34D399',
    chapters: [],
  },
  {
    id: 'pandas',
    title: 'Pandas Data Pipelines',
    shortTitle: 'Pandas Studio',
    tagline: 'DataFrames, joins, groupby aggregations, and clean ETL workflows.',
    language: 'Python • Data',
    runnerType: 'pyodide',
    moduleCount: 12,
    status: 'coming-soon',
    accentColor: '#FBBF24',
    chapters: [],
  },
  {
    id: 'react',
    title: 'React Interactive Models',
    shortTitle: 'React Hooks',
    tagline: 'Render cycles, hook mental models, and state architecture labs.',
    language: 'TypeScript • Web',
    runnerType: 'js',
    moduleCount: 14,
    status: 'coming-soon',
    accentColor: '#7DD3FC',
    chapters: [],
  },
  {
    id: 'pytorch',
    title: 'PyTorch Tensors & Autograd',
    shortTitle: 'PyTorch',
    tagline: 'Tensor shapes, autograd graphs, loss curves, and training loops.',
    language: 'Python • AI',
    runnerType: 'pyodide',
    moduleCount: 10,
    status: 'coming-soon',
    accentColor: '#FB7185',
    chapters: [],
  },
];

export const ACHIEVEMENT_BADGES: AchievementId[] = [
  'first-script',
  'week-streak',
  'bfgs-master',
  'boss-slayer',
];

export function getTrackById(trackId: string): TrackCatalogEntry | undefined {
  return TRACK_REGISTRY.find((t) => t.id === trackId);
}
