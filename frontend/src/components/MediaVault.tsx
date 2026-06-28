import React, { useState, useEffect } from 'react';
import { useSimContext } from '../context/SimulationContext';
import { Play, Square, Wand2, Archive } from 'lucide-react';

export const MediaVault = () => {
  const { startSimulation, stopSimulation, isRunning, stats } = useSimContext();
  const [transcript, setTranscript] = useState("I just found the ultimate productivity hack for 2026.");
  const [mode, setMode] = useState("TikTok FYP Matrix");
  const [hooks, setHooks] = useState<string[]>([]);
  const [loadingHooks, setLoadingHooks] = useState(false);
  const [vaultHistory, setVaultHistory] = useState<any[]>([]);

  const fetchVault = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/vault');
      const data = await res.json();
      setVaultHistory(data);
    } catch (e) {
      console.error("Failed to fetch vault", e);
    }
  };

  useEffect(() => {
    fetchVault();
  }, []);

  const handleStop = async () => {
    stopSimulation();
    try {
      await fetch('http://localhost:8000/api/vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          predicted_views: stats.views,
          engagement_rate: stats.views > 0 ? (stats.likes + stats.comments) / stats.views : 0,
          virality_score: stats.virality_score
        })
      });
      fetchVault();
    } catch (e) {
      console.error("Failed to save to vault", e);
    }
  };

  const generateHooks = async () => {
    setLoadingHooks(true);
    try {
      const res = await fetch('http://localhost:8000/api/generate-hooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript })
      });
      const data = await res.json();
      setHooks(data.hooks);
    } catch (e) {
      console.error(e);
    }
    setLoadingHooks(false);
  };

  return (
    <div className="glass-panel flex-1 flex flex-col p-4 overflow-y-auto">
      <h2 className="text-lg font-semibold mb-4 text-zinc-200">Media Vault Ledger</h2>
      
      <div className="flex flex-col gap-3 mb-6">
        <label className="text-sm font-medium text-zinc-400">Content Concept / Transcript</label>
        <textarea 
          className="w-full h-32 bg-zinc-950/50 border border-zinc-800 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-500/50 resize-none"
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
        />
        
        <label className="text-sm font-medium text-zinc-400 mt-2">Distribution Profile</label>
        <select 
          className="bg-zinc-950/50 border border-zinc-800 rounded-lg p-2 text-sm focus:outline-none"
          value={mode}
          onChange={(e) => setMode(e.target.value)}
        >
          <option>TikTok FYP Matrix</option>
          <option>X/Twitter Velocity Engine</option>
          <option>LinkedIn Professional Graph</option>
        </select>
        
        <div className="flex gap-2 mt-4">
          <button 
            onClick={generateHooks}
            disabled={loadingHooks}
            className="flex-1 flex items-center justify-center gap-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 py-2 rounded-lg transition-colors text-sm font-medium"
          >
            <Wand2 className="w-4 h-4" />
            {loadingHooks ? 'Generating...' : 'A/B Hooks'}
          </button>
          
          {isRunning ? (
            <button 
              onClick={handleStop}
              className="flex-1 flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 py-2 rounded-lg transition-colors text-sm font-medium"
            >
              <Square className="w-4 h-4 fill-current" />
              Halt & Save
            </button>
          ) : (
            <button 
              onClick={() => startSimulation(transcript, mode)}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 py-2 rounded-lg transition-colors text-sm font-medium"
            >
              <Play className="w-4 h-4 fill-current" />
              Simulate
            </button>
          )}
        </div>
      </div>

      {hooks.length > 0 && (
        <div className="flex flex-col gap-2 mt-4 border-t border-white/5 pt-4">
          <h3 className="text-sm font-semibold text-zinc-300">Generated Variations</h3>
          {hooks.map((h, i) => (
            <div key={i} className="bg-black/20 p-3 rounded border border-white/5 text-sm text-zinc-300">
              <span className="text-xs text-indigo-400 font-mono mb-1 block">Var {i+1}</span>
              {h}
            </div>
          ))}
        </div>
      )}

      {/* Vault History */}
      <div className="mt-8 border-t border-white/5 pt-4">
        <div className="flex items-center gap-2 mb-4">
          <Archive className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-zinc-300">Persistent Vault</h3>
        </div>
        <div className="flex flex-col gap-3">
          {vaultHistory.length === 0 ? (
            <div className="text-xs text-zinc-500 italic">No past simulations saved yet.</div>
          ) : (
            vaultHistory.map((item, i) => (
              <div key={i} className="bg-black/40 p-3 rounded-lg border border-white/5 cursor-pointer hover:border-emerald-500/50 transition-colors">
                <h4 className="text-xs font-semibold text-zinc-200 mb-1 truncate">{item.title}</h4>
                <div className="flex justify-between text-[10px] font-mono text-zinc-400">
                  <span>Views: {item.predicted_views}</span>
                  <span className="text-emerald-400">Virality: {item.virality_score.toFixed(2)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
