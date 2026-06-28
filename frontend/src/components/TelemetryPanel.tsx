import React from 'react';
import { useSimContext } from '../context/SimulationContext';
import { Eye, Heart, MessageSquare, Share2, TrendingUp } from 'lucide-react';

export const TelemetryPanel = () => {
  const { stats } = useSimContext();

  const metrics = [
    { label: 'Predicted Views', value: stats.views, icon: Eye, color: 'text-blue-400' },
    { label: 'Engagement Likes', value: stats.likes, icon: Heart, color: 'text-emerald-400' },
    { label: 'Debate Comments', value: stats.comments, icon: MessageSquare, color: 'text-purple-400' },
    { label: 'Share Cascades', value: stats.shares, icon: Share2, color: 'text-orange-400' }
  ];

  return (
    <div className="glass-panel p-4 shrink-0 flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-white/5 pb-2">
        <h2 className="text-sm font-semibold text-zinc-200 uppercase tracking-widest">Live Telemetry</h2>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-green-400" />
          <span className="text-xl font-bold font-mono text-green-400">{stats.virality_score.toFixed(2)}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {metrics.map((m, i) => (
          <div key={i} className="bg-black/20 rounded-lg p-3 border border-white/5 flex flex-col items-center justify-center gap-1">
            <m.icon className={`w-5 h-5 ${m.color}`} />
            <span className="text-2xl font-bold font-mono text-zinc-100">{m.value}</span>
            <span className="text-xs text-zinc-500 font-medium">{m.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
