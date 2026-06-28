import React, { useEffect, useRef } from 'react';
import { useSimContext } from '../context/SimulationContext';
import { Terminal } from 'lucide-react';

export const ThreadLog = () => {
  const { comments } = useSimContext();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [comments]);

  return (
    <div className="glass-panel flex-1 flex flex-col min-h-0 overflow-hidden relative">
      <div className="p-3 border-b border-white/5 bg-black/40 flex items-center gap-2 shrink-0">
        <Terminal className="w-4 h-4 text-purple-400" />
        <h2 className="text-sm font-semibold text-zinc-200">Adversarial Debate Tunnels</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-xs">
        {comments.length === 0 ? (
          <div className="text-zinc-600 italic">Waiting for node interactions...</div>
        ) : (
          comments.map((c, i) => (
            <div key={i} className="flex flex-col gap-1 border-l-2 border-purple-500/50 pl-2">
              <span className="text-purple-400 font-bold">
                [Agent_{c.node} ({c.persona})]
              </span>
              <span className="text-zinc-300">"{c.text}"</span>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
};
