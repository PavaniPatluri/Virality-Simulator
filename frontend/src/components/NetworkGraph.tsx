import React, { useMemo, useState, useRef, useEffect } from 'react';
import { useSimContext } from '../context/SimulationContext';

const STATE_COLORS: Record<string, string> = {
  Inactive:  '#d1d5db',   // light grey  — matches legend
  Watched:   '#2563eb',   // vivid blue  — matches legend
  Liked:     '#059669',   // vivid green — matches legend
  Commented: '#7c3aed',   // vivid purple— matches legend
  Shared:    '#ea580c'    // vivid orange— matches legend
};

const STATE_GLOW: Record<string, string> = {
  Inactive:  'none',
  Watched:   '0 0 14px rgba(37,99,235,0.8)',
  Liked:     '0 0 14px rgba(5,150,105,0.8)',
  Commented: '0 0 14px rgba(124,58,237,0.8)',
  Shared:    '0 0 16px rgba(234,88,12,0.9)',
};

// Radius per state
const STATE_RADIUS: Record<string, number> = {
  Inactive:  11,
  Watched:   13,
  Liked:     13,
  Commented: 13,
  Shared:    15,
};

// Stable random positions (only computed once per node count)
function generatePositions(count: number, w: number, h: number) {
  const positions: { x: number; y: number }[] = [];
  const MIN_DIST = 22;
  let attempts = 0;
  while (positions.length < count && attempts < count * 20) {
    attempts++;
    const x = 14 + Math.random() * (w - 28);
    const y = 14 + Math.random() * (h - 28);
    const tooClose = positions.some(p => Math.hypot(p.x - x, p.y - y) < MIN_DIST);
    if (!tooClose) positions.push({ x, y });
  }
  // Fill remaining with simple random if min-dist failed
  while (positions.length < count) {
    positions.push({ x: 14 + Math.random() * (w - 28), y: 14 + Math.random() * (h - 28) });
  }
  return positions;
}

export const NetworkGraph = () => {
  const { graphData, nodeStateMap } = useSimContext();
  const [hoveredNode, setHoveredNode] = useState<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 800, h: 500 });

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setDims({ w: containerRef.current.offsetWidth, h: containerRef.current.offsetHeight });
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Stable positions — recalculate only when node count or dims change
  const positions = useMemo(
    () => generatePositions(graphData.nodes?.length ?? 0, dims.w, dims.h),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [graphData.nodes?.length, dims.w, dims.h]
  );

  const displayNodes = useMemo(() => {
    if (!graphData.nodes) return [];
    return graphData.nodes.map((n: any, i: number) => ({
      ...n,
      currentState: nodeStateMap.get(n.id) ?? 'Inactive',
      x: positions[i]?.x ?? Math.random() * dims.w,
      y: positions[i]?.y ?? Math.random() * dims.h,
    }));
  }, [graphData.nodes, nodeStateMap, positions, dims]);

  const activeCount = useMemo(
    () => [...nodeStateMap.values()].filter(s => s !== 'Inactive').length,
    [nodeStateMap]
  );

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden"
      style={{ background: '#f8f8f8' }}
    >
      {/* Legend strip */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center gap-4 px-4 py-2 z-10"
        style={{ background: 'rgba(248,248,248,0.95)', borderTop: '1px solid #e4e4e7' }}>
        {Object.entries(STATE_COLORS).map(([state, color]) => (
          <div key={state} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-[10px] font-medium" style={{ color: '#71717a' }}>{state}</span>
          </div>
        ))}
        <span className="ml-auto text-[10px] font-mono" style={{ color: '#a1a1aa' }}>
          <span style={{ color: '#f97316', fontWeight: 700 }}>{activeCount}</span> / {displayNodes.length} active
        </span>
      </div>

      {displayNodes.length === 0 ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-sm animate-pulse" style={{ color: '#a1a1aa' }}>
            INITIALIZING MATRIX TOPOLOGY...
          </span>
        </div>
      ) : (
        <svg
          width={dims.w}
          height={dims.h - 32}
          className="absolute top-0 left-0"
          style={{ overflow: 'visible' }}
        >
          {/* Draw faint connection lines between close neighbors */}
          {displayNodes.map((node: any, i: number) => {
            if (node.currentState === 'Inactive') return null;
            return displayNodes
              .slice(i + 1, i + 4)
              .filter((nb: any) => nb.currentState !== 'Inactive')
              .map((nb: any, j: number) => {
                const dist = Math.hypot(node.x - nb.x, node.y - nb.y);
                if (dist > 120) return null;
                return (
                  <line key={`${i}-${j}`}
                    x1={node.x} y1={node.y} x2={nb.x} y2={nb.y}
                    stroke={STATE_COLORS[node.currentState]}
                    strokeOpacity={0.15}
                    strokeWidth={1}
                  />
                );
              });
          })}

          {/* Draw nodes */}
          {displayNodes.map((node: any) => {
            const color  = STATE_COLORS[node.currentState] ?? STATE_COLORS.Inactive;
            const isActive = node.currentState !== 'Inactive';
            const isHovered = hoveredNode?.id === node.id;
            const r = (STATE_RADIUS[node.currentState] ?? 11) + (isHovered ? 3 : 0);

            return (
              <g key={node.id}
                onMouseEnter={() => setHoveredNode(node)}
                onMouseLeave={() => setHoveredNode(null)}
                style={{ cursor: 'crosshair' }}
              >
                {/* Outer glow ring for active nodes */}
                {isActive && (
                  <circle cx={node.x} cy={node.y} r={r + 6}
                    fill={color} opacity={0.2}
                    style={{ transition: 'all 0.4s ease' }}
                  />
                )}
                {/* Main circle */}
                <circle
                  cx={node.x} cy={node.y} r={r}
                  fill={color}
                  stroke={isHovered ? '#111' : isActive ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.08)'}
                  strokeWidth={isHovered ? 2.5 : 1}
                  style={{
                    transition: 'all 0.35s ease',
                    filter: isActive ? STATE_GLOW[node.currentState] : 'drop-shadow(0 1px 2px rgba(0,0,0,0.12))'
                  }}
                />
                {/* State letter badge */}
                {isActive && (
                  <text x={node.x} y={node.y + 0.5}
                    textAnchor="middle" dominantBaseline="middle"
                    fontSize={8} fontWeight="800" fill="white" opacity={0.9}
                    style={{ pointerEvents: 'none', userSelect: 'none' }}
                  >
                    {node.currentState[0]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}

      {/* Hover tooltip */}
      {hoveredNode && (
        <div
          className="absolute z-20 rounded-xl shadow-2xl p-4 min-w-[200px]"
          style={{
            top: 16, right: 16,
            background: 'rgba(255,255,255,0.97)',
            border: '1px solid #e4e4e7',
            pointerEvents: 'none',
            boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
          }}
        >
          <div className="text-[10px] font-bold mb-2 uppercase tracking-wider" style={{ color: '#a1a1aa' }}>Agent Details</div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: STATE_COLORS[hoveredNode.currentState] }} />
            <span className="text-sm font-mono font-bold" style={{ color: '#18181b' }}>#{String(hoveredNode.id).padStart(3, '0')}</span>
          </div>
          <div className="text-xs mb-3" style={{ color: '#71717a' }}>{hoveredNode.persona_trait || 'Consumer'}</div>
          <div className="flex justify-between text-xs mb-1">
            <span style={{ color: '#a1a1aa' }}>Status</span>
            <strong style={{ color: STATE_COLORS[hoveredNode.currentState] }}>{hoveredNode.currentState}</strong>
          </div>
          <div className="flex justify-between text-xs mb-1">
            <span style={{ color: '#a1a1aa' }}>Cluster</span>
            <span className="font-mono" style={{ color: '#18181b' }}>{hoveredNode.cluster ?? '—'}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span style={{ color: '#a1a1aa' }}>Influence</span>
            <span className="font-mono" style={{ color: '#18181b' }}>{hoveredNode.influence ?? '—'}</span>
          </div>
        </div>
      )}
    </div>
  );
};
