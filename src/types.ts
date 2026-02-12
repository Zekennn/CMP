export interface Match {
  id: number;
  teamA: string;
  teamB: string;
  date?: string;
  venue: string;
  stage: string;
  // Prediction data from API
  prediction?: {
    teamAProb: number;
    teamBProb: number;
    predictedScore: number;
    confidence: number;
    winner: string;
  };
}

export interface Prediction {
  predictedScore: number;
  teamA: string;
  teamB: string;
  teamAProb: number;
  teamBProb: number;
  winner?: string;
  confidence?: number;
}
