import React, { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { useSimulation } from '../hooks/useSimulation';

const SimulationContext = createContext<ReturnType<typeof useSimulation> | null>(null);

export const SimulationProvider = ({ children }: { children: ReactNode }) => {
  const simulation = useSimulation();
  return (
    <SimulationContext.Provider value={simulation}>
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimContext = () => {
  const context = useContext(SimulationContext);
  if (!context) throw new Error('useSimContext must be used within SimulationProvider');
  return context;
};
