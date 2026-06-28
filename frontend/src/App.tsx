import React from 'react';
import { NetworkGraph } from './components/NetworkGraph';
import { MediaVault } from './components/MediaVault';
import { TelemetryPanel } from './components/TelemetryPanel';
import { ThreadLog } from './components/ThreadLog';
import { TopBar } from './components/TopBar';

function App() {
  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-zinc-950 p-4 gap-4 text-zinc-100">
      <TopBar />
      <div className="flex-1 grid grid-cols-12 gap-4 min-h-0">
        
        {/* Left Console: Cols 1-3 */}
        <div className="col-span-3 flex flex-col gap-4 min-h-0">
          <MediaVault />
        </div>

        {/* Center Console: Cols 4-8 */}
        <div className="col-span-5 glass-panel flex flex-col min-h-0 relative overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-black/20 shrink-0">
            <h2 className="text-lg font-semibold tracking-wide text-zinc-200">Simulation Matrix</h2>
          </div>
          <div className="flex-1 relative">
             <NetworkGraph />
          </div>
        </div>

        {/* Right Console: Cols 9-12 */}
        <div className="col-span-4 flex flex-col gap-4 min-h-0">
          <TelemetryPanel />
          <ThreadLog />
        </div>
      </div>
    </div>
  );
}

export default App;
