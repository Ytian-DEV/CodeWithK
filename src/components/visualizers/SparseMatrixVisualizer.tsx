import React, { useMemo, useState } from 'react';

const INITIAL_GRID: number[][] = [
  [0, 0, 0, 0, 0],
  [0, 1, 0, 0, 0],
  [0, 0, 0, 2, 0],
  [1, 0, 0, 0, 0],
  [0, 0, 0, 0, 5],
];

const CYCLE_VALUES = [0, 1, 2, 5];

export const SparseMatrixVisualizer: React.FC = () => {
  const [grid, setGrid] = useState<number[][]>(() => INITIAL_GRID.map((row) => [...row]));

  const toggleCell = (r: number, c: number) => {
    setGrid((prev) =>
      prev.map((row, ri) =>
        ri === r
          ? row.map((val, ci) => {
              if (ci !== c) return val;
              const idx = CYCLE_VALUES.indexOf(val);
              return CYCLE_VALUES[(idx + 1) % CYCLE_VALUES.length];
            })
          : row,
      ),
    );
  };

  const csr = useMemo(() => {
    const data: number[] = [];
    const indices: number[] = [];
    const indptr: number[] = [0];

    for (const row of grid) {
      for (let c = 0; c < row.length; c++) {
        if (row[c] !== 0) {
          data.push(row[c]);
          indices.push(c);
        }
      }
      indptr.push(data.length);
    }

    const total = grid.length * grid[0].length;
    const nnz = data.length;
    const sparsityPct = Math.round(((total - nnz) / total) * 100);
    return { data, indices, indptr, nnz, total, sparsityPct };
  }, [grid]);

  return (
    <div className="flex flex-col gap-4 rounded-[14px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--cwk-ink)]">
            Interactive 5&times;5 CSR Matrix Inspector
          </h3>
          <p className="text-xs text-[var(--cwk-muted)]">
            Click any cell to cycle values (0 &rarr; 1 &rarr; 2 &rarr; 5) and watch CSR arrays update.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setGrid([
                [0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0],
              ])
            }
            className="cursor-pointer rounded-[8px] border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]"
          >
            Zero All
          </button>
          <button
            type="button"
            onClick={() => setGrid(INITIAL_GRID.map((row) => [...row]))}
            className="cursor-pointer rounded-[8px] border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]"
          >
            Preset
          </button>
        </div>
      </div>

      <div className="grid items-center gap-4 sm:grid-cols-12">
        <div className="grid grid-cols-5 gap-1.5 sm:col-span-5">
          {grid.map((row, r) =>
            row.map((val, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => toggleCell(r, c)}
                aria-label={`Row ${r} Col ${c} value ${val}`}
                className={`flex h-9 cursor-pointer items-center justify-center rounded-[6px] border font-mono text-xs font-semibold transition-colors ${
                  val !== 0
                    ? 'border-[#F28CB4] bg-[#F6A9C6] text-[#14101A]'
                    : 'border-[var(--cwk-border)] bg-[var(--cwk-bg)] text-[var(--cwk-subtle)] hover:border-[var(--cwk-border-strong)]'
                }`}
              >
                {val}
              </button>
            )),
          )}
        </div>

        <div className="space-y-2 rounded-[10px] border border-[#22202B] bg-[#0B0A0F] p-4 font-mono text-xs text-[#F8F7FA] sm:col-span-7">
          <div className="flex justify-between text-[#9B96A8]">
            <span>nnz: {csr.nnz} / {csr.total}</span>
            <span className="text-[#34D399]">{csr.sparsityPct}% sparse</span>
          </div>
          <div>
            <span className="text-[#9B96A8]">mat.data = </span>
            <span className="text-[#F6A9C6]">[{csr.data.join(', ')}]</span>
          </div>
          <div>
            <span className="text-[#9B96A8]">mat.indices = </span>
            <span className="text-[#7DD3FC]">[{csr.indices.join(', ')}]</span>
          </div>
          <div>
            <span className="text-[#9B96A8]">mat.indptr = </span>
            <span className="text-[#F8F7FA]">[{csr.indptr.join(', ')}]</span>
          </div>
        </div>
      </div>
    </div>
  );
};
