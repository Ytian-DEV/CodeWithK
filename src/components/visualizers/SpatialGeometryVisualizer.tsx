import React, { useMemo, useRef, useState } from 'react';

interface Pt {
  x: number;
  y: number;
}

const INITIAL_PTS: Pt[] = [
  { x: 2.0, y: 2.0 },
  { x: 4.5, y: 8.2 },
  { x: 7.8, y: 7.5 },
  { x: 8.5, y: 2.5 },
  { x: 5.0, y: 4.5 },
  { x: 3.3, y: 5.8 },
];

function cross(o: Pt, a: Pt, b: Pt): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

/** Andrew's monotone chain convex hull (returns CCW vertex indices). */
function computeConvexHull(pts: Pt[]): number[] {
  if (pts.length < 3) return pts.map((_, i) => i);
  const indexed = pts.map((p, idx) => ({ p, idx })).sort((a, b) => a.p.x - b.p.x || a.p.y - b.p.y);

  const lower: number[] = [];
  for (const item of indexed) {
    while (
      lower.length >= 2 &&
      cross(pts[lower[lower.length - 2]], pts[lower[lower.length - 1]], item.p) <= 0
    ) {
      lower.pop();
    }
    lower.push(item.idx);
  }

  const upper: number[] = [];
  for (let i = indexed.length - 1; i >= 0; i--) {
    const item = indexed[i];
    while (
      upper.length >= 2 &&
      cross(pts[upper[upper.length - 2]], pts[upper[upper.length - 1]], item.p) <= 0
    ) {
      upper.pop();
    }
    upper.push(item.idx);
  }

  lower.pop();
  upper.pop();
  return [...lower, ...upper];
}

const SVG_W = 500;
const SVG_H = 196;
const PAD = 20;

export const SpatialGeometryVisualizer: React.FC = () => {
  const [pts, setPts] = useState<Pt[]>(() => INITIAL_PTS.map((p) => ({ ...p })));
  const [mode, setMode] = useState<'hull' | 'kdtree'>('hull');
  const [queryPt, setQueryPt] = useState<Pt>({ x: 5.4, y: 5.2 });
  const svgRef = useRef<SVGSVGElement>(null);

  const toSvgX = (x: number) => PAD + (x / 10) * (SVG_W - PAD * 2);
  const toSvgY = (y: number) => SVG_H - PAD - (y / 10) * (SVG_H - PAD * 2);

  const hullIndices = useMemo(() => computeConvexHull(pts), [pts]);

  const nearest = useMemo(() => {
    let bestIdx = 0;
    let bestEuclid = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const dx = pts[i].x - queryPt.x;
      const dy = pts[i].y - queryPt.y;
      const d = Math.hypot(dx, dy);
      if (d < bestEuclid) {
        bestEuclid = d;
        bestIdx = i;
      }
    }
    const target = pts[bestIdx];
    const cityblock = Math.abs(target.x - queryPt.x) + Math.abs(target.y - queryPt.y);
    return { index: bestIdx, point: target, euclidean: bestEuclid, cityblock };
  }, [pts, queryPt]);

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * SVG_W;
    const svgY = ((e.clientY - rect.top) / rect.height) * SVG_H;
    const x = Math.round(Math.max(0.4, Math.min(9.6, ((svgX - PAD) / (SVG_W - PAD * 2)) * 10)) * 10) / 10;
    const y = Math.round(Math.max(0.4, Math.min(9.6, ((SVG_H - PAD - svgY) / (SVG_H - PAD * 2)) * 10)) * 10) / 10;

    if (mode === 'kdtree') {
      setQueryPt({ x, y });
    } else if (pts.length < 14) {
      setPts((prev) => [...prev, { x, y }]);
    }
  };

  const hullPointsAttr = hullIndices
    .map((idx) => `${toSvgX(pts[idx].x).toFixed(1)},${toSvgY(pts[idx].y).toFixed(1)}`)
    .join(' ');

  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-[#22202B] bg-[#111015] p-5 text-[#F8F7FA]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[#F8F7FA]">
            Convex Hull &amp; KDTree Spatial Lab
          </h3>
          <p className="text-xs text-[#9B96A8]">
            {mode === 'hull'
              ? 'Click canvas to add points (up to 14) and update ConvexHull vertices live.'
              : 'Click anywhere on canvas to move the KDTree query target (qx, qy).'}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 rounded-[8px] border border-[#22202B] bg-[#0B0A0F] p-1">
            {(
              [
                { id: 'hull', label: 'Convex Hull' },
                { id: 'kdtree', label: 'KDTree Query' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  mode === tab.id
                    ? 'bg-[#2A2736] text-[#F8F7FA]'
                    : 'text-[#9B96A8] hover:text-[#F8F7FA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setPts(INITIAL_PTS.map((p) => ({ ...p })));
              setQueryPt({ x: 5.4, y: 5.2 });
            }}
            className="cursor-pointer rounded-[8px] border border-[#22202B] bg-[#191720] px-2.5 py-1.5 text-[11px] font-semibold text-[#9B96A8] hover:text-[#F8F7FA]"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="h-[196px] w-full overflow-hidden rounded-[10px] border border-[#22202B] bg-[#0B0A0F]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          onClick={handleCanvasClick}
          className="h-full w-full cursor-crosshair"
          role="img"
          aria-label="2D spatial geometry canvas"
        >
          {[2, 4, 6, 8].map((v) => (
            <g key={v}>
              <line
                x1={toSvgX(v)}
                x2={toSvgX(v)}
                y1={PAD}
                y2={SVG_H - PAD}
                stroke="#181620"
                strokeWidth="1"
              />
              <line
                x1={PAD}
                x2={SVG_W - PAD}
                y1={toSvgY(v)}
                y2={toSvgY(v)}
                stroke="#181620"
                strokeWidth="1"
              />
            </g>
          ))}

          {mode === 'hull' && hullIndices.length >= 3 && (
            <polygon
              points={hullPointsAttr}
              fill="#F6A9C6"
              fillOpacity="0.12"
              stroke="#F6A9C6"
              strokeWidth="2"
            />
          )}

          {mode === 'kdtree' && (
            <>
              <line
                x1={toSvgX(queryPt.x)}
                y1={toSvgY(queryPt.y)}
                x2={toSvgX(nearest.point.x)}
                y2={toSvgY(nearest.point.y)}
                stroke="#7DD3FC"
                strokeDasharray="4 3"
                strokeWidth="2"
              />
              <circle
                cx={toSvgX(queryPt.x)}
                cy={toSvgY(queryPt.y)}
                r="6"
                fill="#7DD3FC"
                stroke="#0B0A0F"
                strokeWidth="2"
              />
            </>
          )}

          {pts.map((pt, idx) => {
            const onHull = hullIndices.includes(idx);
            const isNearest = mode === 'kdtree' && nearest.index === idx;
            return (
              <g key={idx}>
                <circle
                  cx={toSvgX(pt.x)}
                  cy={toSvgY(pt.y)}
                  r={isNearest || onHull ? 5 : 4}
                  fill={isNearest ? '#34D399' : onHull && mode === 'hull' ? '#F6A9C6' : '#E6E2EA'}
                />
                <text
                  x={toSvgX(pt.x) + 7}
                  y={toSvgY(pt.y) - 6}
                  fill="#9B96A8"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  P{idx}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {mode === 'hull' ? (
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#9B96A8]">
          <span>points: {pts.length}</span>
          <span>
            hull.vertices: [
            <span className="text-[#F6A9C6]">{hullIndices.join(', ')}</span>]
          </span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#9B96A8]">
          <span>
            query: ({queryPt.x.toFixed(1)}, {queryPt.y.toFixed(1)}) &rarr; nearest:{' '}
            <span className="text-[#34D399]">P{nearest.index}</span>
          </span>
          <span>
            euclidean={nearest.euclidean.toFixed(3)} | cityblock={nearest.cityblock.toFixed(3)}
          </span>
        </div>
      )}
    </div>
  );
};
