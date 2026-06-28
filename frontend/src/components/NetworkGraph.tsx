import React, { useMemo, useState } from 'react';
import { useSimContext } from '../context/SimulationContext';

const STATE_COLORS = {
  Inactive: '#27272a',
  Watched: '#3b82f6',
  Liked: '#10b981',
  Commented: '#8b5cf6',
  Shared: '#f97316'
};

const GLOW_COLORS = {
  Inactive: 'transparent',
  Watched: 'rgba(59, 130, 246, 0.5)',
  Liked: 'rgba(16, 185, 129, 0.5)',
  Commented: 'rgba(139, 92, 246, 0.5)',
  Shared: 'rgba(249, 115, 22, 0.5)'
};

// Build row sizes that form a triangle with total ~500 nodes
// Rows: 1, 3, 5, 7, ... (odd numbers) — top to bottom
function buildTriangleRows(totalNodes: number) {
  const rows: number[] = [];
  let count = 0;
  let rowSize = 1;
  while (count < totalNodes) {
    const take = Math.min(rowSize, totalNodes - count);
    rows.push(take);
    count += take;
    rowSize += 2;
  }
  return rows;
}

export const NetworkGraph = () => {
  const { graphData, nodeUpdates } = useSimContext();
  const [hoveredNode, setHoveredNode] = useState<any>(null);

  const displayNodes = useMemo(() => {
    if (!graphData.nodes) return [];
    const updateMap = new Map(nodeUpdates.map(u => [u.node, u.state]));
    return graphData.nodes.map((n: any) => ({
      ...n,
      currentState: updateMap.get(n.id) || n.state || 'Inactive'
    }));
  }, [graphData.nodes, nodeUpdates]);

  const rows = useMemo(() => buildTriangleRows(displayNodes.length), [displayNodes.length]);

  // Distribute nodes across rows
  const rowsWithNodes = useMemo(() => {
    let idx = 0;
    return rows.map(rowSize => {
      const slice = displayNodes.slice(idx, idx + rowSize);
      idx += rowSize;
      return slice;
    });
  }, [rows, displayNodes]);

  return (
    <div className="absolute inset-0 bg-zinc-950 flex flex-col items-center justify-center overflow-auto p-4">
      {displayNodes.length === 0 ? (
        <span className="text-zinc-500 animate-pulse font-mono tracking-widest text-sm">
          INITIALIZING MATRIX TOPOLOGY...
        </span>
      ) : (
        <div className="relative flex flex-col items-center gap-[5px] w-full">
          {rowsWithNodes.map((rowNodes, rowIdx) => (
            <div
              key={rowIdx}
              className="flex flex-row items-center justify-center gap-[5px]"
            >
              {rowNodes.map((node: any) => {
                const state = node.currentState as keyof typeof STATE_COLORS;
                const color = STATE_COLORS[state];
                const glow = GLOW_COLORS[state];
                const isActive = state !== 'Inactive';
                const isHovered = hoveredNode?.id === node.id;

                return (
                  <div
                    key={node.id}
                    onMouseEnter={() => setHoveredNode(node)}
                    onMouseLeave={() => setHoveredNode(null)}
                    className="cursor-crosshair transition-all duration-300"
                    style={{
                      width: '9px',
                      height: '9px',
                      borderRadius: '2px',
                      backgroundColor: color,
                      boxShadow: isActive ? `0 0 8px ${glow}, 0 0 16px ${glow}` : 'none',
                      border: isHovered ? '1px solid rgba(255,255,255,0.8)' : '1px solid transparent',
                      transform: isActive ? 'scale(1.15)' : 'scale(1)',
                    }}
                  />
                );
              })}
            </div>
          ))}

          {/* Floating Tooltip */}
          {hoveredNode && (
            <div
              className="fixed bottom-8 right-8 bg-zinc-900/95 border border-white/10 p-4 rounded-xl shadow-2xl backdrop-blur-md z-50 min-w-[210px]"
              style={{ pointerEvents: 'none' }}
            >
              <div className="text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-wider">Agent Details</div>
              <div className="flex items-center gap-2 mb-1">
                <div
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: STATE_COLORS[hoveredNode.currentState as keyof typeof STATE_COLORS] }}
                />
                <span className="text-sm font-mono text-zinc-200">
                  #{String(hoveredNode.id).padStart(3, '0')}
                </span>
              </div>
              <div className="text-xs text-zinc-400 mb-3">{hoveredNode.persona || 'Consumer'}</div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-zinc-500">Status</span>
                <strong style={{ color: STATE_COLORS[hoveredNode.currentState as keyof typeof STATE_COLORS] }}>
                  {hoveredNode.currentState}
                </strong>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-zinc-500">Resistance</span>
                <span className="text-zinc-300 font-mono">
                  {hoveredNode.resistance ? hoveredNode.resistance.toFixed(2) : '0.50'}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
