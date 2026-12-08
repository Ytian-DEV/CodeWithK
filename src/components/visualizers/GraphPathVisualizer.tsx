import React, { useMemo, useState } from 'react';

interface GraphEdge {
  u: number;
  v: number;
  w: number;
}

const NODE_COORDS: { id: number; x: number; y: number }[] = [
  { id: 0, x: 76, y: 98 },
  { id: 1, x: 204, y: 42 },
  { id: 2, x: 204, y: 154 },
  { id: 3, x: 344, y: 42 },
  { id: 4, x: 432, y: 108 },
];

const PRESETS: Record<string, GraphEdge[]> = {
  network: [
    { u: 0, v: 1, w: 1 },
    { u: 0, v: 2, w: 4 },
    { u: 1, v: 2, w: 2 },
    { u: 1, v: 3, w: 5 },
    { u: 2, v: 3, w: 1 },
    { u: 3, v: 4, w: 2 },
  ],
  islands: [
    { u: 0, v: 1, w: 2 },
    { u: 1, v: 2, w: 1 },
    { u: 0, v: 2, w: 0 },
    { u: 1, v: 3, w: 0 },
    { u: 2, v: 3, w: 0 },
    { u: 3, v: 4, w: 4 },
  ],
  hub: [
    { u: 0, v: 1, w: 2 },
    { u: 0, v: 2, w: 0 },
    { u: 1, v: 2, w: 1 },
    { u: 1, v: 3, w: 4 },
    { u: 1, v: 4, w: 8 },
    { u: 3, v: 4, w: 0 },
  ],
};

const WEIGHT_CYCLE = [1, 2, 4, 8, 0];

function solveGraph(edges: GraphEdge[], source: number) {
  const n = NODE_COORDS.length;
  const dist = Array<number>(n).fill(Infinity);
  const pred = Array<number>(n).fill(-1);
  const visited = Array<boolean>(n).fill(false);

  dist[source] = 0;
  for (let iter = 0; iter < n; iter++) {
    let bestU = -1;
    for (let u = 0; u < n; u++) {
      if (!visited[u] && (bestU === -1 || dist[u] < dist[bestU])) {
        bestU = u;
      }
    }
    if (bestU === -1 || !Number.isFinite(dist[bestU])) break;
    visited[bestU] = true;

    for (const edge of edges) {
      if (edge.w <= 0) continue;
      if (edge.u === bestU || edge.v === bestU) {
        const nb = edge.u === bestU ? edge.v : edge.u;
        const cand = dist[bestU] + edge.w;
        if (cand < dist[nb]) {
          dist[nb] = cand;
          pred[nb] = bestU;
        }
      }
    }
  }

  // BFS Connected Components
  const compIds = Array<number>(n).fill(-1);
  let componentCount = 0;
  for (let start = 0; start < n; start++) {
    if (compIds[start] !== -1) continue;
    const cid = componentCount++;
    const queue = [start];
    compIds[start] = cid;
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const edge of edges) {
        if (edge.w <= 0) continue;
        if (edge.u === cur || edge.v === cur) {
          const nb = edge.u === cur ? edge.v : edge.u;
          if (compIds[nb] === -1) {
            compIds[nb] = cid;
            queue.push(nb);
          }
        }
      }
    }
  }

  return { dist, pred, compIds, componentCount };
}

export const GraphPathVisualizer: React.FC = () => {
  const [edges, setEdges] = useState<GraphEdge[]>(() => PRESETS.network.map((e) => ({ ...e })));
  const [source, setSource] = useState<number>(0);

  const solved = useMemo(() => solveGraph(edges, source), [edges, source]);

  const cycleEdgeWeight = (index: number) => {
    setEdges((prev) =>
      prev.map((edge, idx) => {
        if (idx !== index) return edge;
        const pos = WEIGHT_CYCLE.indexOf(edge.w);
        return { ...edge, w: WEIGHT_CYCLE[(pos + 1) % WEIGHT_CYCLE.length] };
      }),
    );
  };

  const isTreeEdge = (u: number, v: number) =>
    solved.pred[u] === v || solved.pred[v] === u;

  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-[#22202B] bg-[#111015] p-5 text-[#F8F7FA]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[#F8F7FA]">
            Dijkstra &amp; Connected Components Graph Lab
          </h3>
          <p className="text-xs text-[#9B96A8]">
            Click a node to set source; click any edge weight to cycle (1 &rarr; 2 &rarr; 4 &rarr; 8 &rarr; off).
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-[8px] border border-[#22202B] bg-[#0B0A0F] p-1">
          {(
            [
              { id: 'network', label: 'Network' },
              { id: 'islands', label: '2 Components' },
              { id: 'hub', label: 'Hub' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setEdges(PRESETS[p.id].map((e) => ({ ...e })))}
              className="cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-semibold text-[#9B96A8] transition-colors hover:bg-[#22202B] hover:text-[#F8F7FA]"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[196px] w-full overflow-hidden rounded-[10px] border border-[#22202B] bg-[#0B0A0F]">
        <svg viewBox="0 0 500 196" className="h-full w-full" role="img" aria-label="Weighted graph">
          {edges.map((edge, idx) => {
            const a = NODE_COORDS[edge.u];
            const b = NODE_COORDS[edge.v];
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            const active = edge.w > 0;
            const inTree = active && isTreeEdge(edge.u, edge.v);

            return (
              <g
                key={`${edge.u}-${edge.v}`}
                onClick={() => cycleEdgeWeight(idx)}
                className="cursor-pointer"
              >
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={inTree ? '#F6A9C6' : active ? '#3E3A4D' : '#1E1B26'}
                  strokeWidth={inTree ? 3 : 2}
                  strokeDasharray={active ? undefined : '4 4'}
                />
                <circle
                  cx={mx}
                  cy={my}
                  r="11"
                  fill={inTree ? '#2A1722' : '#16141D'}
                  stroke={inTree ? '#F6A9C6' : '#2D2A38'}
                  strokeWidth="1.5"
                />
                <text
                  x={mx}
                  y={my + 4}
                  textAnchor="middle"
                  fill={active ? '#F8F7FA' : '#676275'}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {active ? edge.w : '×'}
                </text>
              </g>
            );
          })}

          {NODE_COORDS.map((node) => {
            const isSource = node.id === source;
            const d = solved.dist[node.id];
            return (
              <g
                key={node.id}
                onClick={() => setSource(node.id)}
                className="cursor-pointer"
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="19"
                  fill={isSource ? '#F6A9C6' : '#191720'}
                  stroke={isSource ? '#F6A9C6' : '#5D5768'}
                  strokeWidth="2"
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fill={isSource ? '#14101A' : '#F8F7FA'}
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="Space Grotesk, sans-serif"
                >
                  {node.id}
                </text>
                <text
                  x={node.x}
                  y={node.y + 32}
                  textAnchor="middle"
                  fill={Number.isFinite(d) ? '#34D399' : '#FB7185'}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {Number.isFinite(d) ? `d=${d}` : 'inf'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#9B96A8]">
        <span>
          dijkstra(indices={source}): [
          <span className="text-[#F6A9C6]">
            {solved.dist.map((d) => (Number.isFinite(d) ? d : 'inf')).join(', ')}
          </span>
          ]
        </span>
        <span className="text-[#34D399]">
          components: {solved.componentCount}
        </span>
      </div>
    </div>
  );
};
