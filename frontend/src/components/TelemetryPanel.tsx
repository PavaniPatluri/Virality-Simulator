import React, { useEffect, useRef, useState } from 'react';
import { useSimContext } from '../context/SimulationContext';
import { Eye, Heart, MessageSquare, Share2, TrendingUp } from 'lucide-react';

export const TelemetryPanel = () => {
  const { stats, isRunning } = useSimContext();
  const [prevStats, setPrevStats] = useState(stats);
  const [flash, setFlash] = useState<Record<string, boolean>>({});

  // Flash a card when its value changes
  useEffect(() => {
    const changed: Record<string, boolean> = {};
    if (stats.views    !== prevStats.views)    changed.views    = true;
    if (stats.likes    !== prevStats.likes)    changed.likes    = true;
    if (stats.comments !== prevStats.comments) changed.comments = true;
    if (stats.shares   !== prevStats.shares)   changed.shares   = true;

    if (Object.keys(changed).length > 0) {
      setFlash(changed);
      const t = setTimeout(() => setFlash({}), 400);
      setPrevStats(stats);
      return () => clearTimeout(t);
    }
  }, [stats]);

  const metrics = [
    { key: 'views',    label: 'Predicted Views',   value: stats.views,    icon: Eye,          color: '#3b82f6', bg: 'rgba(59,130,246,0.08)'  },
    { key: 'likes',    label: 'Engagement Likes',  value: stats.likes,    icon: Heart,        color: '#10b981', bg: 'rgba(16,185,129,0.08)'  },
    { key: 'comments', label: 'Debate Comments',   value: stats.comments, icon: MessageSquare,color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)'  },
    { key: 'shares',   label: 'Share Cascades',    value: stats.shares,   icon: Share2,       color: '#f97316', bg: 'rgba(249,115,22,0.08)'  },
  ];

  return (
    <div className="glass-panel p-4 shrink-0 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-green-400 animate-pulse' : 'bg-zinc-600'}`} />
          <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Live Telemetry</h2>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-green-400" />
          <span
            className="text-2xl font-bold font-mono text-green-400"
            style={{ transition: 'all 0.3s ease' }}
          >
            {stats.virality_score.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 gap-3">
        {metrics.map((m) => {
          const Icon = m.icon;
          const isFlashing = flash[m.key];
          return (
            <div
              key={m.key}
              className="rounded-xl p-3 border flex flex-col items-center justify-center gap-1.5"
              style={{
                background: isFlashing ? m.bg : 'rgba(0,0,0,0.25)',
                borderColor: isFlashing ? m.color + '55' : 'rgba(255,255,255,0.05)',
                transition: 'background 0.3s ease, border-color 0.3s ease',
                boxShadow: isFlashing ? `0 0 16px ${m.color}22` : 'none'
              }}
            >
              <Icon style={{ color: m.color, width: 18, height: 18 }} />
              <span
                className="text-2xl font-bold font-mono text-zinc-100"
                style={{ transition: 'all 0.2s ease' }}
              >
                {m.value.toLocaleString()}
              </span>
              <span className="text-[10px] text-zinc-500 font-medium text-center">{m.label}</span>
            </div>
          );
        })}
      </div>

      {/* Virality bar */}
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between text-[10px] text-zinc-500">
          <span>Virality Index</span>
          <span className="text-green-400 font-mono">{Math.min(stats.virality_score * 10, 100).toFixed(0)}%</span>
        </div>
        <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-emerald-500 to-orange-500 rounded-full"
            style={{
              width: `${Math.min(stats.virality_score * 10, 100)}%`,
              transition: 'width 0.5s ease'
            }}
          />
        </div>
      </div>
    </div>
  );
};
