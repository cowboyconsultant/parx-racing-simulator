import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { RaceSimulation, HorsePrediction } from '../types';

interface RaceResultProps {
  race: RaceSimulation;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as HorsePrediction;
    return (
      <div className="bg-parx-dark p-4 border border-gray-600 rounded shadow-xl">
        <p className="font-bold text-white mb-1">#{data.programNumber} {data.name}</p>
        <p className="text-parx-accent">Win Probability: {data.winProbability}%</p>
        <p className="text-gray-300 text-xs mt-2 max-w-[200px]">{data.reasoning}</p>
      </div>
    );
  }
  return null;
};

export const RaceResult: React.FC<RaceResultProps> = ({ race }) => {
  // Sort horses by projected finish (Win Probability descending)
  const sortedHorses = [...race.horses].sort((a, b) => b.winProbability - a.winProbability);

  return (
    <div className="bg-parx-card rounded-xl overflow-hidden shadow-lg border border-gray-700 mb-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-parx-dark to-slate-900 p-4 flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-700">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <span className="bg-parx-accent text-parx-dark text-sm px-2 py-1 rounded">RACE {race.raceNumber}</span>
            <span className="text-gray-400 text-base font-normal ml-2">{race.distance} • {race.surface}</span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">{race.conditions}</p>
        </div>
        <div className="mt-2 md:mt-0 flex flex-col items-end">
          <div className="text-xs font-bold text-parx-gold uppercase tracking-widest">PACE SCENARIO</div>
          <div className="text-sm text-white">{race.paceScenario}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
        
        {/* Chart Section */}
        <div className="p-6 border-b lg:border-b-0 lg:border-r border-gray-700 bg-slate-900/50">
            <h3 className="text-gray-400 text-xs font-bold uppercase mb-4 tracking-wider">Win Probability Model (10k Runs)</h3>
            <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sortedHorses} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis 
                    type="category" 
                    dataKey="programNumber" 
                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }} 
                    width={30}
                />
                <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
                <Bar dataKey="winProbability" radius={[0, 4, 4, 0]}>
                    {sortedHorses.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : index === 1 ? '#fbbf24' : index === 2 ? '#f97316' : '#475569'} />
                    ))}
                </Bar>
                </BarChart>
            </ResponsiveContainer>
            </div>
        </div>

        {/* Table Section */}
        <div className="p-0 overflow-x-auto">
            <table className="w-full text-left border-collapse">
            <thead className="bg-parx-dark/50 text-xs uppercase text-gray-500 font-semibold">
                <tr>
                <th className="p-3">#</th>
                <th className="p-3">Horse</th>
                <th className="p-3 text-right">Win %</th>
                <th className="p-3 text-right hidden sm:table-cell">Place %</th>
                <th className="p-3 hidden sm:table-cell">AI Analysis</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-700 text-sm">
                {sortedHorses.map((horse, idx) => (
                <tr key={horse.programNumber} className={`hover:bg-white/5 transition-colors ${idx === 0 ? 'bg-emerald-900/10' : ''}`}>
                    <td className="p-3 font-mono font-bold text-gray-400">{horse.programNumber}</td>
                    <td className="p-3">
                        <div className="font-bold text-white">{horse.name}</div>
                        <div className="text-xs text-gray-500">{horse.jockey} / {horse.trainer}</div>
                    </td>
                    <td className="p-3 text-right font-bold text-parx-accent">{horse.winProbability}%</td>
                    <td className="p-3 text-right text-gray-400 hidden sm:table-cell">{horse.placeProbability}%</td>
                    <td className="p-3 text-gray-400 text-xs hidden sm:table-cell w-1/3">
                        {horse.reasoning}
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};
