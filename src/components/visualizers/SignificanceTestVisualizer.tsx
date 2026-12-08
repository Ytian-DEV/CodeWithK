import React, { useMemo, useState } from 'react';

function logGamma(z: number): number {
  const g = 7;
  const p = [
    0.9999999999998099, 676.5203681218851, -1259.1392167224028, 771.3234287776531,
    -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6,
    1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  const x = z - 1;
  let ag = p[0];
  for (let i = 1; i < g + 2; i++) {
    ag += p[i] / (x + i);
  }
  const t = x + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(ag);
}

function betacf(a: number, b: number, x: number): number {
  const MAXIT = 120;
  const EPS = 3e-7;
  const FPMIN = 1e-30;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

function regularizedIncompleteBeta(a: number, b: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betacf(a, b, x)) / a;
  }
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

function welchTTest(m1: number, s1: number, n1: number, m2: number, s2: number, n2: number) {
  const v1 = (s1 * s1) / n1;
  const v2 = (s2 * s2) / n2;
  const se = Math.sqrt(v1 + v2);
  const t = se > 0 ? (m1 - m2) / se : 0;
  const num = (v1 + v2) * (v1 + v2);
  const den = (v1 * v1) / (n1 - 1) + (v2 * v2) / (n2 - 1);
  const df = den > 0 ? num / den : n1 + n2 - 2;
  const x = df / (df + t * t);
  const p = Math.max(0, Math.min(1, regularizedIncompleteBeta(df / 2, 0.5, x)));
  return { t, df, p };
}

function normalPdf(x: number, mean: number, std: number): number {
  const z = (x - mean) / std;
  return Math.exp(-0.5 * z * z) / (std * Math.sqrt(2 * Math.PI));
}

const SVG_W = 500;
const SVG_H = 172;
const PAD_X = 20;
const PAD_Y = 16;
const X_MIN = -6;
const X_MAX = 6;

export const SignificanceTestVisualizer: React.FC = () => {
  const [meanA, setMeanA] = useState(0.0);
  const [meanB, setMeanB] = useState(0.9);
  const [std, setStd] = useState(1.2);
  const [nSamples, setNSamples] = useState(30);

  const stats = useMemo(
    () => welchTTest(meanA, std, nSamples, meanB, std, nSamples),
    [meanA, meanB, std, nSamples],
  );

  const maxY = useMemo(() => Math.max(0.45, normalPdf(0, 0, std) * 1.15), [std]);

  const toSvgX = (x: number) => PAD_X + ((x - X_MIN) / (X_MAX - X_MIN)) * (SVG_W - PAD_X * 2);
  const toSvgY = (y: number) => SVG_H - PAD_Y - (y / maxY) * (SVG_H - PAD_Y * 2);

  const buildPdfPath = (mean: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = X_MIN + (i / 100) * (X_MAX - X_MIN);
      const y = normalPdf(x, mean, std);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const pathA = useMemo(() => buildPdfPath(meanA), [meanA, std, maxY]); // eslint-disable-line react-hooks/exhaustive-deps
  const pathB = useMemo(() => buildPdfPath(meanB), [meanB, std, maxY]); // eslint-disable-line react-hooks/exhaustive-deps
  const significant = stats.p < 0.05;

  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-[#22202B] bg-[#111015] p-5 text-[#F8F7FA]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[#F8F7FA]">
            Welch&apos;s t-Test &amp; p-Value Lab
          </h3>
          <p className="text-xs text-[#9B96A8]">
            Shift sample means, spread, and sample count n to observe how t and p respond.
          </p>
        </div>

        <span
          className={`rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold ${
            significant
              ? 'border-[#1F5C46] bg-[#0E261E] text-[#D1FAE5]'
              : 'border-[#3A3648] bg-[#1D1B26] text-[#D4CFE0]'
          }`}
        >
          {significant ? 'p < 0.05 • Reject H0' : 'p ≥ 0.05 • Fail to reject'}
        </span>
      </div>

      <div className="h-[172px] w-full overflow-hidden rounded-[10px] border border-[#22202B] bg-[#0B0A0F]">
        <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="h-full w-full" role="img" aria-label="Two sample Gaussian distributions">
          <line x1={PAD_X} x2={SVG_W - PAD_X} y1={toSvgY(0)} y2={toSvgY(0)} stroke="#1E1B28" strokeWidth="1" />
          <path d={pathA} fill="none" stroke="#7DD3FC" strokeWidth="2.2" />
          <path d={pathB} fill="none" stroke="#F6A9C6" strokeWidth="2.2" />
        </svg>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 font-mono text-[11px] text-[#7DD3FC]">
          <span>Sample A mean: {meanA.toFixed(1)}</span>
          <input
            type="range"
            min={-2.5}
            max={2.5}
            step={0.1}
            value={meanA}
            onChange={(e) => setMeanA(parseFloat(e.target.value))}
            className="cursor-pointer accent-[#7DD3FC]"
          />
        </label>
        <label className="flex flex-col gap-1 font-mono text-[11px] text-[#F6A9C6]">
          <span>Sample B mean: {meanB.toFixed(1)}</span>
          <input
            type="range"
            min={-2.5}
            max={2.5}
            step={0.1}
            value={meanB}
            onChange={(e) => setMeanB(parseFloat(e.target.value))}
            className="cursor-pointer accent-[#F6A9C6]"
          />
        </label>
        <label className="flex flex-col gap-1 font-mono text-[11px] text-[#9B96A8]">
          <span>Std dev σ: {std.toFixed(1)}</span>
          <input
            type="range"
            min={0.5}
            max={2.5}
            step={0.1}
            value={std}
            onChange={(e) => setStd(parseFloat(e.target.value))}
            className="cursor-pointer accent-[#9B96A8]"
          />
        </label>
        <label className="flex flex-col gap-1 font-mono text-[11px] text-[#9B96A8]">
          <span>Sample size n: {nSamples} per group</span>
          <input
            type="range"
            min={10}
            max={120}
            step={5}
            value={nSamples}
            onChange={(e) => setNSamples(parseInt(e.target.value, 10))}
            className="cursor-pointer accent-[#9B96A8]"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[#22202B] bg-[#191720] px-3.5 py-2 font-mono text-xs text-[#9B96A8]">
        <span>t = {stats.t.toFixed(4)}</span>
        <span>df = {stats.df.toFixed(1)}</span>
        <span className={significant ? 'text-[#34D399]' : 'text-[#F8F7FA]'}>
          p-value = {stats.p < 0.0001 ? stats.p.toExponential(2) : stats.p.toFixed(4)}
        </span>
      </div>
    </div>
  );
};
