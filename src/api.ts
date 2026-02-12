/**
 * API client for T20 Winner Prediction backend
 */

const API_BASE_URL = "http://localhost:5000";

export interface PredictionResponse {
    success: boolean;
    prediction: {
        teamA: string;
        teamB: string;
        venue: string;
        teamAProb: number;
        teamBProb: number;
        winner: string;
        winnerProb: number;
        predictedScore: number;
        confidence: number;
    };
    error?: string;
}

export interface TeamsResponse {
    teams: string[];
}

export interface VenuesResponse {
    venues: string[];
}

/**
 * Fetch prediction for a match
 */
export async function fetchPrediction(
    teamA: string,
    teamB: string,
    venue: string = ""
): Promise<PredictionResponse> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/predict`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ teamA, teamB, venue }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error("Error fetching prediction:", error);
        throw error;
    }
}

/**
 * Fetch list of available teams
 */
export async function fetchTeams(): Promise<string[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/teams`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: TeamsResponse = await response.json();
        return data.teams || [];
    } catch (error) {
        console.error("Error fetching teams:", error);
        throw error;
    }
}

/**
 * Fetch list of available venues
 */
export async function fetchVenues(): Promise<string[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/venues`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: VenuesResponse = await response.json();
        return data.venues || [];
    } catch (error) {
        console.error("Error fetching venues:", error);
        throw error;
    }
}

/**
 * Check if the API is healthy
 */
export async function checkApiHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/health`);
        return response.ok;
    } catch (error) {
        return false;
    }
}
