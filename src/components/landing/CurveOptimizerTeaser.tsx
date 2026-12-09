import React, { useMemo, useRef, useState } from 'react';

interface DescentPoint {
  x: number;
  y: number;
}

interface CurveOptimizerTeaserProps {
  x0?: number;
  onChangeX0?: (next: number) => void;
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
    x = Math.max(-5.5, Math.min(5.5, x + clampedStep));
    trail.push({ x, y: objective(x) });
    if (Math.abs(grad) < 0.01 && Math.abs(clampedStep) < 0.005) break;
  }
  return trail;
}

const SVG_W = 540;
const SVG_H = 192;
const PAD_X = 24;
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

export const CurveOptimizerTeaser: React.FC<CurveOptimizerTeaserProps> = ({
  x0: controlledX0,
  onChangeX0,
}) => {
  const [internalX0, setInternalX0] = useState<number>(-2.4);
  const svgRef = useRef<SVGSVGElement>(null);

  const x0 = controlledX0 ?? internalX0;
  const setX0 = (next: number) => {
    const rounded = Math.round(Math.max(-5.5, Math.min(5.5, next)) * 10) / 10;
    if (onChangeX0) {
      onChangeX0(rounded);
    } else {
      setInternalX0(rounded);
    }
  };

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const x = X_MIN + (i / 140) * (X_MAX - X_MIN);
      const y = objective(x);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const trail = useMemo(() => runGradientDescent(x0), [x0]);
  const finalPt = trail[trail.length - 1];
  const startPt = trail[0];

  const trailPath = useMemo(
    () =>
      trail
        .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toSvgX(pt.x).toFixed(1)} ${toSvgY(pt.y).toFixed(1)}`)
        .join(' '),
    [trail],
  );

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * SVG_W;
    const norm = (relX - PAD_X) / (SVG_W - PAD_X * 2);
    const nextX = X_MIN + norm * (X_MAX - X_MIN);
    setX0(nextX);
  };

  const sliderPct = Math.max(0, Math.min(100, ((x0 - -5.5) / 11) * 100));

  return (
    <div className="cwk-card-elevated relative flex flex-col gap-4 overflow-hidden rounded-[28px] p-5 text-[var(--cwk-ink)] sm:p-6">
      <div
        aria-hidden="true"
        className="cwk-art-peach pointer-events-none absolute -right-16 -top-16 h-40 w-56 rounded-full opacity-45 blur-2xl"
      />

      {/* Block 1: Header */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2.5 text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)]">
          <span className="cwk-sense-orb h-3 w-3 shrink-0 rounded-full" aria-hidden="true" />
          <span>scipy.optimize.minimize — BFGS</span>
        </span>
        <span className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-3 py-1 font-mono text-[11px] text-[var(--cwk-muted)]">
          Live Math &bull; Interactive
        </span>
      </div>

      {/* Block 2: Minimal Plot Canvas */}
      <div className="relative z-10 h-[200px] w-full overflow-hidden rounded-[20px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)]">
        <div className="cwk-dot-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          onClick={handleSvgClick}
          className="relative z-10 h-full w-full cursor-crosshair"
          role="img"
          aria-label="Interactive SciPy objective curve and BFGS descent trail"
        >
          <line
            x1={PAD_X}
            x2={SVG_W - PAD_X}
            y1={toSvgY(0)}
            y2={toSvgY(0)}
            stroke="var(--cwk-border)"
            strokeWidth="1"
          />
          <line
            x1={toSvgX(0)}
            x2={toSvgX(0)}
            y1={PAD_Y}
            y2={SVG_H - PAD_Y}
            stroke="var(--cwk-border)"
            strokeWidth="1"
          />

          <path
            d={curvePath}
            fill="none"
            stroke="var(--cwk-ink)"
            strokeOpacity="0.82"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d={trailPath}
            fill="none"
            stroke="var(--cwk-accent)"
            strokeDasharray="4 4"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          <circle cx={toSvgX(startPt.x)} cy={toSvgY(startPt.y)} r="3.5" fill="var(--cwk-subtle)" />
          <circle
            cx={toSvgX(finalPt.x)}
            cy={toSvgY(finalPt.y)}
            r="10"
            fill="var(--cwk-accent)"
            fillOpacity="0.2"
          />
          <circle cx={toSvgX(finalPt.x)} cy={toSvgY(finalPt.y)} r="5" fill="var(--cwk-accent)" />
        </svg>
      </div>

      {/* Block 3: Inline Slider Pill Bar */}
      <div className="relative z-10 flex items-center gap-4 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-4 py-2.5">
        <label
          htmlFor="teaser-x0-slider"
          className="font-mono text-xs leading-[18px] text-[var(--cwk-muted)] whitespace-nowrap"
        >
          x0 = {x0.toFixed(1)}
        </label>
        <div className="relative flex flex-1 items-center">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--cwk-elevated)]">
            <div
              className="h-full rounded-full bg-[var(--cwk-accent)]"
              style={{ width: `${sliderPct}%` }}
            />
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute h-4 w-4 rounded-full border-2 border-[var(--cwk-surface)] bg-[var(--cwk-accent)] shadow-sm"
            style={{ left: `calc(${sliderPct}% - 8px)` }}
          />
          <input
            id="teaser-x0-slider"
            type="range"
            min={-5.5}
            max={5.5}
            step={0.1}
            value={x0}
            onChange={(e) => setX0(parseFloat(e.target.value))}
            aria-label="Initial guess x0"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>
        <span className="font-mono text-xs font-semibold leading-[18px] text-[var(--cwk-accent-ink)] whitespace-nowrap">
          steps: {trail.length - 1} &nbsp;|&nbsp; x*: {finalPt.x.toFixed(3)}
        </span>
      </div>

      {/* Block 4: 2-Line Code Snippet */}
      <pre className="relative z-10 overflow-x-auto rounded-[16px] border border-[#2B2838] bg-[var(--cwk-code-bg)] px-4 py-3 font-mono text-xs leading-5 text-[#D4CFE0]">
        {`from scipy.optimize import minimize\nres = minimize(lambda x: x**2 + 10*np.sin(x), x0=${x0.toFixed(1)}, method='BFGS')`}
      </pre>
    </div>
  );
};
