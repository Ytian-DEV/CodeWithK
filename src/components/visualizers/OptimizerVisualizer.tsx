import React, { useMemo, useRef, useState } from 'react';

type MethodTab = 'BFGS' | 'Nelder-Mead' | 'Root';

interface Point {
  x: number;
  y: number;
}

function minObjective(x: number): number {
  return x * x + 10 * Math.sin(x);
}

function minGrad(x: number): number {
  return 2 * x + 10 * Math.cos(x);
}

function rootObjective(x: number): number {
  return x + Math.cos(x);
}

function rootDeriv(x: number): number {
  return 1 - Math.sin(x);
}

function solveMin(method: 'BFGS' | 'Nelder-Mead', x0: number): Point[] {
  const pts: Point[] = [{ x: x0, y: minObjective(x0) }];
  if (method === 'BFGS') {
    let x = x0;
    let hInv = 0.08;
    for (let i = 0; i < 24; i++) {
      const g = minGrad(x);
      if (Math.abs(g) < 1e-3) break;
      const step = Math.max(-0.55, Math.min(0.55, -hInv * g));
      const nextX = Math.max(-5.5, Math.min(5.5, x + step));
      const dg = minGrad(nextX) - g;
      if (Math.abs(dg) > 1e-5 && step / dg > 0) {
        hInv = Math.max(0.03, Math.min(0.25, step / dg));
      }
      x = nextX;
      pts.push({ x, y: minObjective(x) });
      if (Math.abs(step) < 0.005) break;
    }
    return pts;
  }

  // Nelder-Mead simplex bracketing in 1D (initial simplex width 0.7)
  let a = x0;
  let b = Math.max(-5.5, Math.min(5.5, x0 + (x0 >= 0 ? -0.7 : 0.7)));
  for (let i = 0; i < 20; i++) {
    const fa = minObjective(a);
    const fb = minObjective(b);
    const low = fa <= fb ? a : b;
    const high = fa <= fb ? b : a;
    pts.push({ x: low, y: Math.min(fa, fb) });
    if (Math.abs(high - low) < 0.01) break;

    const reflected = Math.max(-5.5, Math.min(5.5, 2 * low - high));
    if (minObjective(reflected) < minObjective(low)) {
      a = low;
      b = reflected;
    } else if (minObjective(reflected) < minObjective(high)) {
      a = low;
      b = reflected;
    } else {
      a = low;
      b = (low + high) / 2;
    }
  }
  return pts;
}

function solveRoot(x0: number): Point[] {
  const pts: Point[] = [{ x: x0, y: rootObjective(x0) }];
  let x = x0;
  for (let i = 0; i < 16; i++) {
    const fx = rootObjective(x);
    if (Math.abs(fx) < 1e-4) break;
    const dfx = rootDeriv(x);
    const denom = Math.abs(dfx) < 0.05 ? (dfx >= 0 ? 0.05 : -0.05) : dfx;
    const step = Math.max(-1.2, Math.min(1.2, -fx / denom));
    x = Math.max(-5.5, Math.min(5.5, x + step));
    pts.push({ x, y: rootObjective(x) });
    if (Math.abs(step) < 1e-4) break;
  }
  return pts;
}

const SVG_W = 540;
const SVG_H = 192;
const PAD_X = 24;
const PAD_Y = 20;
const X_MIN = -6;
const X_MAX = 6;

export const OptimizerVisualizer: React.FC = () => {
  const [method, setMethod] = useState<MethodTab>('BFGS');
  const [x0, setX0] = useState<number>(-2.4);
  const svgRef = useRef<SVGSVGElement>(null);

  const yMin = method === 'Root' ? -7 : -11;
  const yMax = method === 'Root' ? 7 : 38;

  const toSvgX = (x: number) =>
    PAD_X + ((x - X_MIN) / (X_MAX - X_MIN)) * (SVG_W - PAD_X * 2);

  const toSvgY = (y: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, y));
    return SVG_H - PAD_Y - ((clamped - yMin) / (yMax - yMin)) * (SVG_H - PAD_Y * 2);
  };

  const fn = method === 'Root' ? rootObjective : minObjective;

  const curvePath = useMemo(() => {
    const cmds: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const x = X_MIN + (i / 140) * (X_MAX - X_MIN);
      const y = fn(x);
      cmds.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
    }
    return cmds.join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [method]);

  const trail = useMemo(
    () => (method === 'Root' ? solveRoot(x0) : solveMin(method, x0)),
    [method, x0],
  );
  const startPt = trail[0];
  const endPt = trail[trail.length - 1];

  const trailPath = trail
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toSvgX(pt.x).toFixed(1)} ${toSvgY(pt.y).toFixed(1)}`)
    .join(' ');

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * SVG_W;
    const norm = (relX - PAD_X) / (SVG_W - PAD_X * 2);
    const nextX = Math.round(Math.max(-5.5, Math.min(5.5, X_MIN + norm * (X_MAX - X_MIN))) * 10) / 10;
    setX0(nextX);
  };

  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-[#22202B] bg-[#111015] p-5 text-[#F8F7FA]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-base font-bold text-[#F8F7FA]">
          2D Curve {method === 'Root' ? 'Root' : 'Minimum'} Finder
        </h3>
        <div className="flex items-center gap-1 rounded-[8px] border border-[#22202B] bg-[#0B0A0F] p-1">
          {(['BFGS', 'Nelder-Mead', 'Root'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMethod(tab)}
              className={`cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                method === tab
                  ? 'bg-[#2A2736] text-[#F8F7FA]'
                  : 'text-[#9B96A8] hover:text-[#F8F7FA]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[192px] w-full overflow-hidden rounded-[10px] border border-[#22202B] bg-[#0B0A0F]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          onClick={handleSvgClick}
          className="h-full w-full cursor-crosshair"
          role="img"
          aria-label={`Interactive ${method} convergence plot`}
        >
          <line
            x1={PAD_X}
            x2={SVG_W - PAD_X}
            y1={toSvgY(0)}
            y2={toSvgY(0)}
            stroke="#1E1B28"
            strokeWidth="1"
          />
          <line
            x1={toSvgX(0)}
            x2={toSvgX(0)}
            y1={PAD_Y}
            y2={SVG_H - PAD_Y}
            stroke="#1E1B28"
            strokeWidth="1"
          />
          <path d={curvePath} fill="none" stroke="#E6E2EA" strokeWidth="2" strokeLinecap="round" />
          <path
            d={trailPath}
            fill="none"
            stroke="#F6A9C6"
            strokeDasharray="3 3"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx={toSvgX(startPt.x)} cy={toSvgY(startPt.y)} r="3.5" fill="#8A8496" />
          <circle cx={toSvgX(endPt.x)} cy={toSvgY(endPt.y)} r="5" fill="#F6A9C6" />
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-mono text-xs text-[#9B96A8]">
          <span>x0 = {x0.toFixed(1)}</span>
          <span>|</span>
          <span>steps = {trail.length - 1}</span>
          <span>|</span>
          <span className="text-[#F6A9C6]">x* = {endPt.x.toFixed(4)}</span>
          <span>|</span>
          <span>f(x*) = {endPt.y.toFixed(4)}</span>
        </div>

        <input
          type="range"
          min={-5.5}
          max={5.5}
          step={0.1}
          value={x0}
          onChange={(e) => setX0(parseFloat(e.target.value))}
          aria-label="Adjust starting guess x0"
          className="h-1.5 w-36 cursor-pointer accent-[#F6A9C6]"
        />
      </div>
    </div>
  );
};
