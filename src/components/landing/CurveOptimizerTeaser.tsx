import React, { useMemo, useState } from 'react';
import { sfx } from '@/lib/sfx';
import { useUiStore } from '@/store/useUiStore';

interface DescentPoint {
  x: number;
  y: number;
}

function objective(x: number): number {
  return x * x + 10 * Math.sin(x);
}

function gradient(x: number): number {
  return 2 * x + 10 * Math.cos(x);
}

function runGradientDescent(x0: number, steps = 28): DescentPoint[] {
  const trail: DescentPoint[] = [{ x: x0, y: objective(x0) }];
  let x = x0;
  let velocity = 0;
  const lr = 0.045;
  const momentum = 0.55;

  for (let i = 0; i < steps; i++) {
    const grad = gradient(x);
    velocity = momentum * velocity - lr * grad;
    const clampedStep = Math.max(-0.6, Math.min(0.6, velocity));
    x = Math.max(-5.8, Math.min(5.8, x + clampedStep));
    trail.push({ x, y: objective(x) });
    if (Math.abs(grad) < 0.01 && Math.abs(clampedStep) < 0.005) break;
  }
  return trail;
}

const SVG_W = 460;
const SVG_H = 220;
const PAD_X = 28;
const PAD_Y = 20;
const X_MIN = -6;
const X_MAX = 6;
const Y_MIN = -11;
const Y_MAX = 38;

function toSvgX(x: number): number {
  return PAD_X + ((x - X_MIN) / (X_MAX - X_MIN)) * (SVG_W - PAD_X * 2);
}

function toSvgY(y: number): number {
  const clamped = Math.max(Y_MIN, Math.min(Y_MAX, y));
  return SVG_H - PAD_Y - ((clamped - Y_MIN) / (Y_MAX - Y_MIN)) * (SVG_H - PAD_Y * 2);
}

export const CurveOptimizerTeaser: React.FC = () => {
  const [x0, setX0] = useState<number>(-2.4);
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = X_MIN + (i / 120) * (X_MAX - X_MIN);
      const y = objective(x);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const trail = useMemo(() => runGradientDescent(x0), [x0]);
  const finalPt = trail[trail.length - 1];
  const startPt = trail[0];
  const isGlobalBasin = finalPt.x < 0;

  const trailPath = useMemo(
    () =>
      trail
        .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toSvgX(pt.x).toFixed(1)} ${toSvgY(pt.y).toFixed(1)}`)
        .join(' '),
    [trail],
  );

  const applyPreset = (val: number) => {
    sfx.click(sfxEnabled);
    setX0(val);
  };

  return (
    <div className="rounded-2xl border border-[#22202B] bg-[#111015] p-5 text-[#F8F7FA]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#9B96A8]">
            Interactive Ch. 04 Lab Preview
          </p>
          <h2 className="font-display text-base font-bold text-[#F8F7FA]">
            f(x) = x² + 10·sin(x) Basin Explorer
          </h2>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium ${
            isGlobalBasin
              ? 'border-[#1F5C46] bg-[#0E261E] text-[#D1FAE5]'
              : 'border-[#614716] bg-[#261D0F] text-[#FEF3C7]'
          }`}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: isGlobalBasin ? '#34D399' : '#FBBF24' }}
          />
          {isGlobalBasin ? 'Global Min' : 'Local Trap'}
        </span>
      </div>

      <div className="rounded-xl border border-[#22202B] bg-[#0B0A0F] p-3">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="h-44 w-full overflow-visible"
          role="img"
          aria-label="Interactive SciPy objective curve and BFGS descent trail"
        >
          {[-10, 0, 15, 30].map((yVal) => (
            <line
              key={yVal}
              x1={PAD_X}
              x2={SVG_W - PAD_X}
              y1={toSvgY(yVal)}
              y2={toSvgY(yVal)}
              stroke="#22202B"
              strokeDasharray="3 4"
              strokeWidth="1"
            />
          ))}
          {[-4, -2, 0, 2, 4].map((xVal) => (
            <line
              key={xVal}
              x1={toSvgX(xVal)}
              x2={toSvgX(xVal)}
              y1={PAD_Y}
              y2={SVG_H - PAD_Y}
              stroke="#1B1922"
              strokeWidth="1"
            />
          ))}

          <path d={curvePath} fill="none" stroke="#E6E2EA" strokeWidth="2.2" strokeLinecap="round" />
          <path d={trailPath} fill="none" stroke="#F6A9C6" strokeWidth="2.4" strokeLinecap="round" />

          {trail.slice(1, -1).map((pt, idx) => (
            <circle
              key={idx}
              cx={toSvgX(pt.x)}
              cy={toSvgY(pt.y)}
              r="2.2"
              fill="#F6A9C6"
              fillOpacity="0.65"
            />
          ))}

          <circle
            cx={toSvgX(startPt.x)}
            cy={toSvgY(startPt.y)}
            r="4.5"
            fill="#111015"
            stroke="#9B96A8"
            strokeWidth="2"
          />
          <circle
            cx={toSvgX(finalPt.x)}
            cy={toSvgY(finalPt.y)}
            r="5.5"
            fill="#F6A9C6"
            stroke="#09080C"
            strokeWidth="2"
          />
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#22202B] pt-2.5 font-mono text-[11px] text-[#9B96A8]">
          <span>
            x0 = <strong className="text-[#F8F7FA]">{x0.toFixed(1)}</strong>
          </span>
          <span>
            x* = <strong className="text-[#F6A9C6]">{finalPt.x.toFixed(3)}</strong>
          </span>
          <span>
            f(x*) = <strong className="text-[#F8F7FA]">{finalPt.y.toFixed(3)}</strong>
          </span>
          <span>{trail.length - 1} steps</span>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="teaser-x0-slider" className="text-xs font-medium text-[#9B96A8]">
            Initial guess <code className="text-[#F6A9C6]">x0</code>
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset(-2.4)}
              className={`rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                Math.abs(x0 - -2.4) < 0.05
                  ? 'border-[#F6A9C6] bg-[#241922] text-[#F6A9C6]'
                  : 'border-[#22202B] bg-[#191720] text-[#9B96A8] hover:text-[#F8F7FA]'
              }`}
            >
              Global Basin (-2.4)
            </button>
            <button
              type="button"
              onClick={() => applyPreset(3.5)}
              className={`rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                Math.abs(x0 - 3.5) < 0.05
                  ? 'border-[#F6A9C6] bg-[#241922] text-[#F6A9C6]'
                  : 'border-[#22202B] bg-[#191720] text-[#9B96A8] hover:text-[#F8F7FA]'
              }`}
            >
              Local Trap (+3.5)
            </button>
          </div>
        </div>

        <input
          id="teaser-x0-slider"
          type="range"
          min={-5.5}
          max={5.5}
          step={0.1}
          value={x0}
          onChange={(e) => setX0(parseFloat(e.target.value))}
          className="h-1.5 w-full cursor-pointer accent-[#F6A9C6]"
        />

        <pre className="overflow-x-auto rounded-xl border border-[#22202B] bg-[#0B0A0F] p-3 font-mono text-[11px] leading-relaxed text-[#E6E2EA]">
          <span className="text-[#9B96A8]">from</span> scipy.optimize{' '}
          <span className="text-[#9B96A8]">import</span> minimize{'\n'}
          res = minimize(<span className="text-[#7DD3FC]">lambda</span> x: x**2 + 10*np.sin(x),{' '}
          <span className="text-[#F6A9C6]">x0={x0.toFixed(1)}</span>, method=
          <span className="text-[#34D399]">&apos;BFGS&apos;</span>)
        </pre>
      </div>
    </div>
  );
};
