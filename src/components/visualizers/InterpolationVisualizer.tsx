import React, { useMemo, useState } from 'react';

const INITIAL_Y = [0.2, 2.1, -0.6, 1.4, -1.8, 2.4];

/** Solve natural cubic spline second derivatives M via tridiagonal Thomas algorithm (unit spacing x = 0..n-1). */
function computeCubicSplineM(y: number[]): number[] {
  const n = y.length;
  const m = Array<number>(n).fill(0);
  if (n < 3) return m;

  const size = n - 2;
  const a = Array<number>(size).fill(1);
  const b = Array<number>(size).fill(4);
  const c = Array<number>(size).fill(1);
  const d = Array<number>(size).fill(0);

  for (let i = 0; i < size; i++) {
    d[i] = 6 * (y[i] - 2 * y[i + 1] + y[i + 2]);
  }

  for (let i = 1; i < size; i++) {
    const w = a[i] / b[i - 1];
    b[i] -= w * c[i - 1];
    d[i] -= w * d[i - 1];
  }

  const sol = Array<number>(size).fill(0);
  sol[size - 1] = d[size - 1] / b[size - 1];
  for (let i = size - 2; i >= 0; i--) {
    sol[i] = (d[i] - c[i] * sol[i + 1]) / b[i];
  }

  for (let i = 0; i < size; i++) {
    m[i + 1] = sol[i];
  }
  return m;
}

function evalLinear(y: number[], x: number): number {
  const clamped = Math.max(0, Math.min(y.length - 1, x));
  const i = Math.min(y.length - 2, Math.floor(clamped));
  const t = clamped - i;
  return y[i] * (1 - t) + y[i + 1] * t;
}

function evalCubicSpline(y: number[], m: number[], x: number): number {
  const clamped = Math.max(0, Math.min(y.length - 1, x));
  const i = Math.min(y.length - 2, Math.floor(clamped));
  const t = clamped - i;
  const u = 1 - t;
  return (
    (m[i] * u * u * u) / 6 +
    (m[i + 1] * t * t * t) / 6 +
    (y[i] - m[i] / 6) * u +
    (y[i + 1] - m[i + 1] / 6) * t
  );
}

const SVG_W = 500;
const SVG_H = 188;
const PAD_X = 24;
const PAD_Y = 18;
const Y_MIN = -4.2;
const Y_MAX = 4.2;

export const InterpolationVisualizer: React.FC = () => {
  const [knots, setKnots] = useState<number[]>(() => [...INITIAL_Y]);
  const [queryX, setQueryX] = useState<number>(2.3);

  const m = useMemo(() => computeCubicSplineM(knots), [knots]);

  const toSvgX = (x: number) => PAD_X + (x / 5) * (SVG_W - PAD_X * 2);
  const toSvgY = (y: number) => {
    const clamped = Math.max(Y_MIN, Math.min(Y_MAX, y));
    return SVG_H - PAD_Y - ((clamped - Y_MIN) / (Y_MAX - Y_MIN)) * (SVG_H - PAD_Y * 2);
  };

  const linearPath = useMemo(
    () =>
      knots
        .map((y, x) => `${x === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`)
        .join(' '),
    [knots],
  );

  const splinePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = (i / 100) * 5;
      const y = evalCubicSpline(knots, m, x);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [knots, m]);

  const yLinear = evalLinear(knots, queryX);
  const yCubic = evalCubicSpline(knots, m, queryX);

  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-[#22202B] bg-[#111015] p-5 text-[#F8F7FA]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[#F8F7FA]">
            interp1d Linear vs. CubicSpline Explorer
          </h3>
          <p className="text-xs text-[#9B96A8]">
            Adjust knot heights or scrub query x to compare piecewise linear vs smooth C² splines.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setKnots([...INITIAL_Y]);
            setQueryX(2.3);
          }}
          className="cursor-pointer rounded-[8px] border border-[#22202B] bg-[#191720] px-2.5 py-1 text-[11px] font-semibold text-[#9B96A8] hover:text-[#F8F7FA]"
        >
          Reset
        </button>
      </div>

      <div className="h-[188px] w-full overflow-hidden rounded-[10px] border border-[#22202B] bg-[#0B0A0F]">
        <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="h-full w-full" role="img" aria-label="Interpolation comparison">
          <line x1={PAD_X} x2={SVG_W - PAD_X} y1={toSvgY(0)} y2={toSvgY(0)} stroke="#1D1A26" strokeWidth="1" />
          <line
            x1={toSvgX(queryX)}
            x2={toSvgX(queryX)}
            y1={PAD_Y}
            y2={SVG_H - PAD_Y}
            stroke="#322F3D"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />

          <path d={linearPath} fill="none" stroke="#7DD3FC" strokeDasharray="5 4" strokeWidth="1.8" />
          <path d={splinePath} fill="none" stroke="#F6A9C6" strokeWidth="2.4" strokeLinecap="round" />

          {knots.map((y, x) => (
            <circle key={x} cx={toSvgX(x)} cy={toSvgY(y)} r="4" fill="#F8F7FA" />
          ))}

          <circle cx={toSvgX(queryX)} cy={toSvgY(yLinear)} r="4" fill="#7DD3FC" />
          <circle cx={toSvgX(queryX)} cy={toSvgY(yCubic)} r="5" fill="#F6A9C6" />
        </svg>
      </div>

      <div className="grid grid-cols-6 gap-2">
        {knots.map((y, idx) => (
          <label key={idx} className="flex flex-col items-center gap-1 font-mono text-[10px] text-[#9B96A8]">
            <span>y[{idx}]={y.toFixed(1)}</span>
            <input
              type="range"
              min={-3.5}
              max={3.5}
              step={0.1}
              value={y}
              onChange={(e) => {
                const nextVal = parseFloat(e.target.value);
                setKnots((prev) => prev.map((v, i) => (i === idx ? nextVal : v)));
              }}
              aria-label={`Knot ${idx} y value`}
              className="w-full cursor-pointer accent-[#F6A9C6]"
            />
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#22202B] bg-[#191720] px-3 py-2 font-mono text-xs">
        <label className="flex items-center gap-2 text-[#9B96A8]">
          <span>x = {queryX.toFixed(2)}</span>
          <input
            type="range"
            min={0}
            max={5}
            step={0.05}
            value={queryX}
            onChange={(e) => setQueryX(parseFloat(e.target.value))}
            aria-label="Interpolation query x"
            className="w-28 cursor-pointer accent-[#7DD3FC]"
          />
        </label>
        <div className="flex items-center gap-3">
          <span className="text-[#7DD3FC]">linear: {yLinear.toFixed(3)}</span>
          <span className="text-[#F6A9C6]">cubic: {yCubic.toFixed(3)}</span>
        </div>
      </div>
    </div>
  );
};
