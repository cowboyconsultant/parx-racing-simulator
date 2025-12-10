export interface HorsePrediction {
  programNumber: string;
  name: string;
  jockey: string;
  trainer: string;
  winProbability: number; // Percentage 0-100
  placeProbability: number; // Percentage 0-100
  showProbability: number; // Percentage 0-100
  projectedFinish: number;
  reasoning: string;
}

export interface RaceSimulation {
  raceNumber: number;
  distance: string;
  surface: string;
  conditions: string;
  horses: HorsePrediction[];
  paceScenario: string; // e.g., "Fast Pace", "Tactical"
  confidenceScore: number; // 1-10
}

export interface SimulationResponse {
  races: RaceSimulation[];
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SIMULATING = 'SIMULATING', // Visual candy phase
  RESULTS = 'RESULTS',
  ERROR = 'ERROR'
}