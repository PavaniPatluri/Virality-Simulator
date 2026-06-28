import React from 'react';
import { Activity, ShieldAlert } from 'lucide-react';

export const TopBar = () => {
  return (
    <div className="w-full glass-panel flex items-center justify-between px-6 py-4 shrink-0 z-50">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-500/50">
          <Activity className="w-6 h-6 text-blue-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 tracking-tight">
            Virality Simulator
          </h1>
          <p className="text-xs text-zinc-400 tracking-widest uppercase font-mono">Agentic Propagation Matrix V2</p>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-xs font-medium text-green-400">System Online</span>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 transition-colors rounded-lg border border-zinc-700">
          <ShieldAlert className="w-4 h-4 text-zinc-400" />
          <span className="text-sm font-medium">Gatekeeper Auth</span>
        </button>
      </div>
    </div>
  );
};
