import React, { useEffect, useRef } from 'react';
import { useSimContext } from '../context/SimulationContext';
import { Terminal, Zap } from 'lucide-react';

const PERSONA_COLORS: Record<string, string> = {
  'Tech-Skeptic GenZ':           '#3b82f6',
  'Crypto-Optimist Millennial':  '#f97316',
  'Corporate LinkedIn Hustler':  '#10b981',
  'Pop-Culture Enthusiast':      '#ec4899',
  'Political Debater':           '#8b5cf6',
};

export const ThreadLog = () => {
  const { comments, isRunning } = useSimContext();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  return (
    <div className="glass-panel flex-1 flex flex-col min-h-0 overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-white/5 bg-black/40 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-purple-400" />
          <h2 className="text-sm font-semibold text-zinc-200">Adversarial Debate Tunnels</h2>
        </div>
        {isRunning && (
          <div className="flex items-center gap-1.5">
            <Zap className="w-3 h-3 text-yellow-400 animate-pulse" />
            <span className="text-[10px] font-mono text-yellow-400 uppercase tracking-wider">Live</span>
          </div>
        )}
        {comments.length > 0 && (
          <span className="text-[10px] font-mono text-zinc-600 ml-auto">{comments.length} interactions</span>
        )}
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 opacity-50">
            <Terminal className="w-8 h-8 text-zinc-600" />
            <p className="text-zinc-600 italic font-mono text-xs text-center">
              Waiting for node interactions...
            </p>
          </div>
        ) : (
          comments.map((c, i) => {
            const color = PERSONA_COLORS[c.persona] ?? '#8b5cf6';
            return (
              <div
                key={i}
                className="flex flex-col gap-1 rounded-lg p-2.5"
                style={{
                  background: 'rgba(0,0,0,0.25)',
                  borderLeft: `3px solid ${color}`,
                  animation: 'fadeSlideIn 0.3s ease'
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider"
                    style={{ color }}
                  >
                    {c.persona ?? 'Agent'}
                  </span>
                  <span className="text-[9px] font-mono text-zinc-600">#{c.node}</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">"{c.text}"</p>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};
