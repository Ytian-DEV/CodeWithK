import React, { useMemo, useState } from 'react';

type CategoryId = 'metric' | 'binary' | 'pressure' | 'energy' | 'codata';

interface UnitOption {
  symbol: string;
  label: string;
  factorToBase: number;
  baseUnit: string;
  pyExpr: string;
}

const CATEGORIES: { id: CategoryId; label: string; units: UnitOption[] }[] = [
  {
    id: 'metric',
    label: 'Metric Prefixes',
    units: [
      { symbol: 'kilo', label: 'kilo (10³)', factorToBase: 1e3, baseUnit: 'unit', pyExpr: 'constants.kilo' },
      { symbol: 'mega', label: 'mega (10⁶)', factorToBase: 1e6, baseUnit: 'unit', pyExpr: 'constants.mega' },
      { symbol: 'milli', label: 'milli (10⁻³)', factorToBase: 1e-3, baseUnit: 'unit', pyExpr: 'constants.milli' },
      { symbol: 'micro', label: 'micro (10⁻⁶)', factorToBase: 1e-6, baseUnit: 'unit', pyExpr: 'constants.micro' },
      { symbol: 'nano', label: 'nano (10⁻⁹)', factorToBase: 1e-9, baseUnit: 'unit', pyExpr: 'constants.nano' },
    ],
  },
  {
    id: 'binary',
    label: 'Binary Prefixes',
    units: [
      { symbol: 'kibi', label: 'kibi (2¹⁰)', factorToBase: 1024, baseUnit: 'bytes', pyExpr: 'constants.kibi' },
      { symbol: 'mebi', label: 'mebi (2²⁰)', factorToBase: 1024 ** 2, baseUnit: 'bytes', pyExpr: 'constants.mebi' },
      { symbol: 'gibi', label: 'gibi (2³⁰)', factorToBase: 1024 ** 3, baseUnit: 'bytes', pyExpr: 'constants.gibi' },
      { symbol: 'tebi', label: 'tebi (2⁴⁰)', factorToBase: 1024 ** 4, baseUnit: 'bytes', pyExpr: 'constants.tebi' },
    ],
  },
  {
    id: 'pressure',
    label: 'Pressure → Pa',
    units: [
      { symbol: 'atm', label: 'Standard Atmosphere', factorToBase: 101325, baseUnit: 'Pa', pyExpr: 'constants.atm' },
      { symbol: 'bar', label: 'Bar', factorToBase: 100000, baseUnit: 'Pa', pyExpr: 'constants.bar' },
      { symbol: 'psi', label: 'Pound per sq in', factorToBase: 6894.757293168361, baseUnit: 'Pa', pyExpr: 'constants.psi' },
      { symbol: 'torr', label: 'Torr / mmHg', factorToBase: 133.32236842105263, baseUnit: 'Pa', pyExpr: 'constants.torr' },
    ],
  },
  {
    id: 'energy',
    label: 'Energy → J',
    units: [
      { symbol: 'eV', label: 'Electronvolt', factorToBase: 1.602176634e-19, baseUnit: 'J', pyExpr: 'constants.eV' },
      { symbol: 'cal', label: 'Thermochemical cal', factorToBase: 4.184, baseUnit: 'J', pyExpr: 'constants.calorie' },
      { symbol: 'kWh', label: 'Kilowatt-hour', factorToBase: 3.6e6, baseUnit: 'J', pyExpr: 'constants.kWh' },
      { symbol: 'Btu', label: 'BTU (IT)', factorToBase: 1055.05585262, baseUnit: 'J', pyExpr: 'constants.Btu' },
    ],
  },
  {
    id: 'codata',
    label: 'CODATA Constants',
    units: [
      { symbol: 'c', label: 'Speed of light', factorToBase: 299792458, baseUnit: 'm/s', pyExpr: 'constants.c' },
      { symbol: 'h', label: 'Planck constant', factorToBase: 6.62607015e-34, baseUnit: 'J·s', pyExpr: 'constants.h' },
      { symbol: 'G', label: 'Gravitational G', factorToBase: 6.6743e-11, baseUnit: 'm³/(kg·s²)', pyExpr: 'constants.G' },
      { symbol: 'N_A', label: 'Avogadro constant', factorToBase: 6.02214076e23, baseUnit: '1/mol', pyExpr: 'constants.Avogadro' },
      { symbol: 'g', label: 'Standard gravity', factorToBase: 9.80665, baseUnit: 'm/s²', pyExpr: 'constants.g' },
    ],
  },
];

function formatScientific(val: number): string {
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e6 || abs < 1e-3) {
    return val.toExponential(6);
  }
  return Number(val.toPrecision(8)).toLocaleString('en-US', { maximumFractionDigits: 6 });
}

export const ConstantsUnitConverter: React.FC = () => {
  const [categoryId, setCategoryId] = useState<CategoryId>('binary');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('mebi');
  const [quantity, setQuantity] = useState<string>('4');

  const category = CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0];
  const selectedUnit =
    category.units.find((u) => u.symbol === selectedSymbol) ?? category.units[0];

  const numericQty = useMemo(() => {
    const parsed = Number(quantity);
    return Number.isFinite(parsed) ? parsed : 0;
  }, [quantity]);

  const result = numericQty * selectedUnit.factorToBase;

  const handleCategoryChange = (nextId: CategoryId) => {
    setCategoryId(nextId);
    const nextCat = CATEGORIES.find((c) => c.id === nextId);
    if (nextCat?.units[0]) {
      setSelectedSymbol(nextCat.units[0].symbol);
    }
  };

  return (
    <div className="flex flex-col gap-4 rounded-[14px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-base font-bold text-[var(--cwk-ink)]">
          SI &amp; CODATA Unit Calculator
        </h3>
        <div className="flex flex-wrap gap-1 rounded-[8px] border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] p-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                categoryId === cat.id
                  ? 'bg-[var(--cwk-ink)] text-[var(--cwk-bg)]'
                  : 'text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-12">
        <div className="flex flex-col gap-1.5 sm:col-span-4">
          <label htmlFor="const-qty" className="text-xs font-medium text-[var(--cwk-muted)]">
            Multiplier
          </label>
          <input
            id="const-qty"
            type="number"
            step="any"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="rounded-[8px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-3 py-2 font-mono text-sm text-[var(--cwk-ink)] focus:border-[var(--cwk-pink)] focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-8">
          <label htmlFor="const-unit" className="text-xs font-medium text-[var(--cwk-muted)]">
            Constant / Unit
          </label>
          <select
            id="const-unit"
            value={selectedUnit.symbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            className="rounded-[8px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-3 py-2 text-sm text-[var(--cwk-ink)] focus:border-[var(--cwk-pink)] focus:outline-none"
          >
            {category.units.map((u) => (
              <option key={u.symbol} value={u.symbol}>
                {u.symbol} — {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-[10px] border border-[#22202B] bg-[#0B0A0F] p-4 font-mono text-xs text-[#F8F7FA]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-[#9B96A8]">Base SI Output</span>
          <span className="text-base font-bold text-[#F6A9C6]">
            {formatScientific(result)} {selectedUnit.baseUnit}
          </span>
        </div>
        <div className="mt-2 border-t border-[#22202B] pt-2 text-[#9B96A8]">
          from scipy import constants &nbsp;&rarr;&nbsp;{' '}
          <span className="text-[#7DD3FC]">
            {numericQty} * {selectedUnit.pyExpr}
          </span>
        </div>
      </div>
    </div>
  );
};
