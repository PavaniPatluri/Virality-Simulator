import React, { useMemo, useState } from 'react';
import { useSimContext } from '../context/SimulationContext';

const STATE_COLORS: Record<string, string> = {
  Inactive:  '#27272a',
  Watched:   '#3b82f6',
  Liked:     '#10b981',
  Commented: '#8b5cf6',
  Shared:    '#f97316'
};

const GLOW_COLORS: Record<string, string> = {
  Inactive:  'transparent',
  Watched:   'rgba(59,130,246,0.55)',
  Liked:     'rgba(16,185,129,0.55)',
  Commented: 'rgba(139,92,246,0.55)',
  Shared:    'rgba(249,115,22,0.55)'
};

export const NetworkGraph = () => {
  const { graphData, nodeStateMap } = useSimContext();
  const [hoveredNode, setHoveredNode] = useState<any>(null);

  // Merge live state map into the static node list
  const displayNodes = useMemo(() => {
    if (!graphData.nodes || graphData.nodes.length === 0) return [];
    return graphData.nodes.map((n: any) => ({
      ...n,
      currentState: nodeStateMap.get(n.id) || 'Inactive'
    }));
  }, [graphData.nodes, nodeStateMap]);

  // Build triangle rows: 1, 3, 5, 7, … nodes per row
  const rowsWithNodes = useMemo(() => {
    const rows: any[][] = [];
    let idx = 0;
    let rowSize = 1;
    while (idx < displayNodes.length) {
      rows.push(displayNodes.slice(idx, idx + rowSize));
      idx += rowSize;
      rowSize += 2;
    }
    return rows;
  }, [displayNodes]);

  const activeCount = useMemo(
    () => [...nodeStateMap.values()].filter(s => s !== 'Inactive').length,
    [nodeStateMap]
  );

  return (
    <div className="absolute inset-0 bg-zinc-950 flex flex-col items-center justify-center overflow-auto p-4">
      {displayNodes.length === 0 ? (
        <span className="text-zinc-500 animate-pulse font-mono tracking-widest text-sm">
          INITIALIZING MATRIX TOPOLOGY...
        </span>
      ) : (
        <div className="relative flex flex-col items-center gap-[5px] w-full">

          {/* Active node counter */}
          <div className="absolute top-2 right-4 text-[10px] font-mono text-zinc-500">
            <span className="text-emerald-400 font-bold">{activeCount}</span> / {displayNodes.length} agents active
          </div>

          {rowsWithNodes.map((rowNodes, rowIdx) => (
            <div key={rowIdx} className="flex flex-row items-center justify-center gap-[5px]">
              {rowNodes.map((node: any) => {
                const state  = node.currentState as string;
                const color  = STATE_COLORS[state] ?? STATE_COLORS.Inactive;
                const glow   = GLOW_COLORS[state]  ?? GLOW_COLORS.Inactive;
                const active = state !== 'Inactive';

                return (
                  <div
                    key={node.id}
                    onMouseEnter={() => setHoveredNode(node)}
                    onMouseLeave={() => setHoveredNode(null)}
                    className="cursor-crosshair"
                    style={{
                      width: '9px',
                      height: '9px',
                      borderRadius: '2px',
                      backgroundColor: color,
                      boxShadow: active ? `0 0 8px ${glow}, 0 0 18px ${glow}` : 'none',
                      border: hoveredNode?.id === node.id ? '1px solid rgba(255,255,255,0.8)' : '1px solid transparent',
                      transform: active ? 'scale(1.2)' : 'scale(1)',
                      transition: 'background-color 0.4s ease, box-shadow 0.4s ease, transform 0.3s ease'
                    }}
                  />
                );
              })}
            </div>
          ))}

          {/* Tooltip HUD */}
          {hoveredNode && (
            <div
              className="fixed bottom-8 right-8 bg-zinc-900/95 border border-white/10 p-4 rounded-xl shadow-2xl backdrop-blur-md z-50 min-w-[210px]"
              style={{ pointerEvents: 'none' }}
            >
              <div className="text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-wider">Agent Details</div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: STATE_COLORS[hoveredNode.currentState] ?? STATE_COLORS.Inactive }} />
                <span className="text-sm font-mono text-zinc-200">#{String(hoveredNode.id).padStart(3, '0')}</span>
              </div>
              <div className="text-xs text-zinc-400 mb-3">{hoveredNode.persona_trait || 'Consumer'}</div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-zinc-500">Status</span>
                <strong style={{ color: STATE_COLORS[hoveredNode.currentState] ?? '#fff' }}>{hoveredNode.currentState}</strong>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-zinc-500">Cluster</span>
                <span className="text-zinc-300 font-mono">{hoveredNode.cluster ?? '—'}</span>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-zinc-500">Influence</span>
                <span className="text-zinc-300 font-mono">{hoveredNode.influence ?? '—'}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
