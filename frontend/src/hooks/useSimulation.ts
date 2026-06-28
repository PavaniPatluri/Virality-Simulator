import { useState, useEffect, useCallback, useRef } from 'react';

const WS_URL = 'ws://localhost:8000/ws/simulate';

export type NodeState = 'Inactive' | 'Watched' | 'Liked' | 'Commented' | 'Shared';

export interface AgentUpdate {
  type: 'state_change' | 'comment';
  node: number;
  state?: NodeState;
  text?: string;
  persona?: string;
}

export interface SimulationStats {
  views: number;
  likes: number;
  comments: number;
  shares: number;
  virality_score: number;
}

export const useSimulation = () => {
  const [stats, setStats] = useState<SimulationStats>({ views: 0, likes: 0, comments: 0, shares: 0, virality_score: 0 });
  const [comments, setComments] = useState<any[]>([]);
  const [nodeUpdates, setNodeUpdates] = useState<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [graphData, setGraphData] = useState<{nodes: any[], links: any[]}>({nodes: [], links: []});
  const wsRef = useRef<WebSocket | null>(null);

  const sendMessage = useCallback((msg: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(msg);
    }
  }, []);

  useEffect(() => {
    // Fetch initial graph
    fetch('http://localhost:8000/api/graph')
      .then(res => res.json())
      .then(data => setGraphData(data))
      .catch(err => console.error("Failed to fetch graph:", err));

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'sim_started') {
          setIsRunning(true);
          setComments([]);
          setNodeUpdates([{node: data.seed_node, state: 'Shared'}]);
        } else if (data.type === 'sim_stopped') {
          setIsRunning(false);
        } else if (data.type === 'tick') {
          if (data.data.stats) {
            setStats(data.data.stats);
          }
          if (data.data.updates) {
            const newComments = data.data.updates.filter((u: any) => u.type === 'comment');
            if (newComments.length > 0) {
              setComments(prev => [...prev, ...newComments].slice(-50)); // keep last 50
            }
            
            const stateChanges = data.data.updates.filter((u: any) => u.type === 'state_change');
            if (stateChanges.length > 0) {
               setNodeUpdates(stateChanges); // Just pass the latest changes to the graph
            }
          }
        }
      } catch(e) {
        // ignore
      }
    };

    return () => {
      ws.close();
    };
  }, []);
  const startSimulation = useCallback((transcript: string, mode: string) => {
    sendMessage(JSON.stringify({ action: 'start', transcript, mode }));
  }, [sendMessage]);

  const stopSimulation = useCallback(() => {
    sendMessage(JSON.stringify({ action: 'stop' }));
  }, [sendMessage]);

  return {
    stats,
    comments,
    nodeUpdates,
    graphData,
    isRunning,
    startSimulation,
    stopSimulation
  };
};
