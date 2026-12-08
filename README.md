# CodeWithK

> *Learn to think in code—not just prompt it.*

**CodeWithK** is a modular, interactive computer science & scientific computing studio featuring browser-native Python execution via Pyodide WebAssembly, live mathematical visualizers, active-recall drills, a Mistakes Vault, and verifiable completion certificates.

## Launch Track: Track #1 — SciPy (10 Chapters / 17 Modules)

1. `01` SciPy Intro & Ecosystem Architecture
2. `02` Getting Started & Submodule Binding
3. `03` SciPy Constants + SI & CODATA Calculator
4. `04` SciPy Optimizers + Interactive 2D Curve Minimum & Root Finder
5. `05` Sparse Data + Interactive 5×5 CSR Matrix Inspector
6. `06` SciPy Graphs + Dijkstra & Connected Components Lab
7. `07` Spatial Data + ConvexHull & KDTree Nearest-Neighbor Explorer
8. `08` MATLAB `.mat` Array Round-Trips (`savemat` / `loadmat`)
9. `09` Interpolation + Piecewise Linear vs. CubicSpline Explorer
10. `10` Significance Tests + Live Welch's `t`-Test & `p`-Value Lab

Plus: Pyodide Scratchpad Lab (10s loop guard), Exercises Hub, Mistakes Vault, Flashcard Deck mode, 25-Question Boss Quiz, Study Plan Checklist, Searchable Cheat Sheet, and `/verify/:code` print-grade diplomas.

## Tech Stack

- **Frontend:** React 19, TypeScript (`strict`), Vite, Tailwind CSS v4, React Router v7, Zustand, Zod, Lucide React
- **In-Browser Python Runtime:** Pyodide (`v0.27.5`) executing `numpy` & `scipy` inside a Web Worker with a 10-second execution timeout
- **Persistence:** Supabase PostgreSQL + Row-Level Security (`supabase/migrations/0001_init.sql`) with automatic local browser persistence fallback (`LocalDemoRepo`) when `.env` keys are omitted

## Local Development

```bash
npm install
npm run dev
```

### Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Optional Supabase Cloud Setup

1. Copy `.env.example` to `.env` and populate `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Run [supabase/migrations/0001_init.sql](./supabase/migrations/0001_init.sql) in your Supabase project SQL editor to create all 9 RLS-protected tables and the public `verify_certificate` RPC.
