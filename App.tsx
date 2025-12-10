import React, { useState } from 'react';
import { AppState, SimulationResponse } from './types';
import { analyzeRaceCard } from './services/geminiService';
import { ProgramInput } from './components/ProgramInput';
import { SimulationVisualizer } from './components/SimulationVisualizer';
import { RaceResult } from './components/RaceResult';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [data, setData] = useState<SimulationResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAnalyze = async (image: string | null, text: string | null) => {
    setErrorMsg(null);
    setAppState(AppState.ANALYZING);
    
    try {
      // 1. Get Analysis from Gemini
      const result = await analyzeRaceCard(image, text);
      setData(result);
      
      // 2. Start Visual Simulation Phase
      setAppState(AppState.SIMULATING);
      
      // 3. Fake delay to let the visualizer run for a moment (2.5 seconds)
      setTimeout(() => {
        setAppState(AppState.RESULTS);
      }, 2500);

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred.");
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setData(null);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-parx-dark text-slate-100 font-sans selection:bg-parx-accent selection:text-parx-dark">
      {/* Navbar */}
      <nav className="border-b border-gray-800 bg-parx-dark/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-3xl">🏇</span>
            <span className="text-xl font-bold tracking-tight text-white">
              PARX<span className="text-parx-accent">PREDICTOR</span>.AI
            </span>
          </div>
          {appState === AppState.RESULTS && (
            <button 
                onClick={handleReset}
                className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
            >
                New Simulation
            </button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        
        {/* Header Hero (Only show on IDLE) */}
        {appState === AppState.IDLE && (
          <div className="text-center mb-12 space-y-4 animate-fade-in-up">
            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter">
              Crush the Track at <span className="text-parx-accent">Parx</span>
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              Upload today's program. Our AI runs <strong>10,000 Monte Carlo simulations</strong> per race 
              to predict winners based on speed, class, and Parx-specific biases.
            </p>
          </div>
        )}

        {/* Input Phase */}
        {(appState === AppState.IDLE || appState === AppState.ANALYZING) && (
           <ProgramInput 
             onAnalyze={handleAnalyze} 
             isLoading={appState === AppState.ANALYZING} 
           />
        )}
        
        {/* Loading/Simulating Phase */}
        {appState === AppState.SIMULATING && (
           <div className="max-w-3xl mx-auto">
             <SimulationVisualizer />
           </div>
        )}

        {/* Error State */}
        {appState === AppState.ERROR && (
          <div className="max-w-2xl mx-auto bg-red-900/20 border border-red-500/50 p-6 rounded-lg text-center">
            <h3 className="text-xl font-bold text-red-400 mb-2">Analysis Failed</h3>
            <p className="text-gray-300">{errorMsg}</p>
            <button 
                onClick={handleReset}
                className="mt-4 px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"
            >
                Try Again
            </button>
          </div>
        )}

        {/* Results Phase */}
        {appState === AppState.RESULTS && data && (
          <div className="max-w-5xl mx-auto">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-white">Simulation Results</h2>
                    <p className="text-gray-400">Analysis completed based on {data.races.length} races found.</p>
                </div>
            </div>

            <div className="space-y-6">
              {data.races.map((race) => (
                <RaceResult key={race.raceNumber} race={race} />
              ))}
            </div>
            
            <div className="mt-12 text-center text-xs text-gray-600">
                <p>Disclaimer: This tool is for entertainment purposes only. Horse racing is unpredictable. Please gamble responsibly.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
