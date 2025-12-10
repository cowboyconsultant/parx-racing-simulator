import React, { useEffect, useState } from 'react';

export const SimulationVisualizer: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [simulationCount, setSimulationCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1; // 2 seconds total roughly
      });
      
      setSimulationCount((prev) => {
         const jump = Math.floor(Math.random() * 500);
         return Math.min(prev + jump, 10000);
      });

    }, 50);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-96 space-y-8 bg-parx-card rounded-xl p-8 shadow-2xl border border-parx-muted/20">
      <div className="relative w-full max-w-lg">
        {/* Track */}
        <div className="h-4 bg-gray-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-parx-accent transition-all duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        {/* Horse Icon Moving */}
        <div 
          className="absolute top-0 -mt-8 transition-all duration-75 ease-out text-3xl"
          style={{ left: `calc(${progress}% - 20px)` }}
        >
          🏇
        </div>
      </div>

      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-white animate-pulse">Running Monte Carlo Simulations...</h2>
        <p className="text-parx-gold text-4xl font-mono font-black">
          {simulationCount.toLocaleString()} / 10,000
        </p>
        <p className="text-gray-400 text-sm">Analyzing Pace, Speed Figures, and Parx Track Bias</p>
      </div>
      
      <div className="grid grid-cols-3 gap-4 text-xs text-gray-500 w-full max-w-lg mt-4">
        <div className="bg-parx-dark p-2 rounded text-center border border-gray-700">Checking Pedigree...</div>
        <div className="bg-parx-dark p-2 rounded text-center border border-gray-700">Analyzing Jockey Stats...</div>
        <div className="bg-parx-dark p-2 rounded text-center border border-gray-700">Calculating Speed Figs...</div>
      </div>
    </div>
  );
};
