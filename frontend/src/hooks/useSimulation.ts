import { useState, useEffect, useCallback, useRef } from 'react';

const WS_URL = 'ws://localhost:8000/ws/simulate';

export type NodeState = 'Inactive' | 'Watched' | 'Liked' | 'Commented' | 'Shared';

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
  const [isRunning, setIsRunning] = useState(false);
  const [graphData, setGraphData] = useState<{nodes: any[], links: any[]}>({nodes: [], links: []});

  // ✅ Persistent cumulative node state map — never resets between ticks
  const [nodeStateMap, setNodeStateMap] = useState<Map<number, NodeState>>(new Map());

  const wsRef = useRef<WebSocket | null>(null);
  const wsReady = useRef(false);

  const sendMessage = useCallback((msg: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(msg);
    } else {
      // Retry after a short delay if not yet open
      setTimeout(() => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(msg);
        }
      }, 500);
    }
  }, []);

  useEffect(() => {
    // Fetch initial graph topology
    fetch('http://localhost:8000/api/graph')
      .then(res => res.json())
      .then(data => setGraphData(data))
      .catch(err => console.error('Failed to fetch graph:', err));

    // Native WebSocket
    const connect = () => {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        wsReady.current = true;
        console.log('✅ WebSocket connected');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'sim_started') {
            setIsRunning(true);
            setComments([]);
            // Reset node state map on new simulation
            setNodeStateMap(new Map([[data.seed_node, 'Shared']]));

          } else if (data.type === 'sim_stopped') {
            setIsRunning(false);

          } else if (data.type === 'tick') {
            if (data.data.stats) {
              setStats({ ...data.data.stats });
            }
            if (data.data.updates) {
              const newComments = data.data.updates.filter((u: any) => u.type === 'comment');
              if (newComments.length > 0) {
                setComments(prev => [...prev, ...newComments].slice(-50));
              }

              const stateChanges = data.data.updates.filter((u: any) => u.type === 'state_change');
              if (stateChanges.length > 0) {
                // ✅ Merge into existing map — nodes keep their state across ticks
                setNodeStateMap(prev => {
                  const next = new Map(prev);
                  stateChanges.forEach((u: any) => next.set(u.node, u.state));
                  return next;
                });
              }
            }
          }
        } catch (e) {
          // ignore parse errors
        }
      };

      ws.onclose = () => {
        wsReady.current = false;
        console.log('WebSocket closed — reconnecting in 2s');
        setTimeout(connect, 2000);
      };

      ws.onerror = (e) => {
        console.error('WebSocket error', e);
      };
    };

    connect();

    return () => {
      wsRef.current?.close();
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
    nodeStateMap,   // ✅ expose map instead of array
    graphData,
    isRunning,
    startSimulation,
    stopSimulation
  };
};
