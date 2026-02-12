import { useState } from "react";
import type { Match } from "../../types";
import { fetchPrediction } from "../../api";
import { T20_2026_TEAMS } from "../teamLogos";

interface Props {
    venues: string[];
    onPredict: (match: Match) => void;
}

export default function PredictionForm({ venues, onPredict }: Props) {
    const [teamA, setTeamA] = useState("");
    const [teamB, setTeamB] = useState("");
    const [venue, setVenue] = useState("");
    const [predicting, setPredicting] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");

        if (!teamA || !teamB) {
            setError("Please select both teams");
            return;
        }

        if (teamA === teamB) {
            setError("Please select different teams");
            return;
        }

        setPredicting(true);

        try {
            const result = await fetchPrediction(teamA, teamB, venue);

            if (result.success && result.prediction) {
                const match: Match = {
                    id: Date.now(),
                    teamA: result.prediction.teamA,
                    teamB: result.prediction.teamB,
                    venue: result.prediction.venue || venue || "Unknown",
                    stage: "T20 World Cup 2026",
                    prediction: result.prediction
                };
                onPredict(match);
            } else {
                setError(result.error || "Failed to get prediction");
            }
        } catch (err) {
            setError("Prediction API offline. Showing randomized demo data.");

            // Generate some random realistic looking values for demo
            const randomProb = Math.floor(Math.random() * 20) + 55; // 55-75%
            const randomScore = Math.floor(Math.random() * 40) + 140; // 140-180

            onPredict({
                id: Date.now(),
                teamA,
                teamB,
                venue: venue || "SSC Cricket Ground",
                stage: "DEMO MODE (API Offline)",
                prediction: {
                    predictedScore: randomScore,
                    teamAProb: randomProb,
                    teamBProb: 100 - randomProb,
                    winner: teamA,
                    confidence: 85
                }
            });
        } finally {
            setPredicting(false);
        }
    }

    const selectStyle: React.CSSProperties = {
        width: '100%',
        padding: '1rem',
        background: 'rgba(255, 255, 255, 0.7)',
        border: '1px solid rgba(14, 110, 133, 0.2)',
        borderRadius: '16px',
        color: 'var(--text-primary)',
        fontSize: '1rem',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        appearance: 'none',
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%230a4f66'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 1.25rem center',
        backgroundSize: '1.25rem',
    };

    const labelStyle: React.CSSProperties = {
        fontSize: '0.85rem',
        fontWeight: '700',
        color: 'var(--primary)',
        marginBottom: '0.75rem',
        display: 'block',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
    };

    return (
        <div className="glass-card" style={{ padding: '3rem', borderRadius: '32px' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '2.5rem', textAlign: 'center' }}>
                MATCH <span style={{ fontWeight: 400 }}>PREDICTION</span>
            </h2>

            <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
                    <div>
                        <label style={labelStyle}>First Team</label>
                        <select value={teamA} onChange={(e) => setTeamA(e.target.value)} style={selectStyle}>
                            <option value="">Select Team</option>
                            {T20_2026_TEAMS.map(team => <option key={team} value={team}>{team}</option>)}
                        </select>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: '0.75rem' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'rgba(14, 110, 133, 0.3)' }}>VS</div>
                    </div>

                    <div>
                        <label style={labelStyle}>Second Team</label>
                        <select value={teamB} onChange={(e) => setTeamB(e.target.value)} style={selectStyle}>
                            <option value="">Select Team</option>
                            {T20_2026_TEAMS.filter(t => t !== teamA).map(team => <option key={team} value={team}>{team}</option>)}
                        </select>
                    </div>
                </div>

                <div style={{ marginBottom: '2.5rem' }}>
                    <label style={labelStyle}>Venue (Optional)</label>
                    <select value={venue} onChange={(e) => setVenue(e.target.value)} style={selectStyle}>
                        <option value="">Select Venue</option>
                        {venues.map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                </div>

                {error && <div style={{ color: 'var(--danger)', fontSize: '0.9rem', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

                <button
                    type="submit"
                    disabled={predicting || !teamA || !teamB}
                    className="primary"
                    style={{
                        width: '100%',
                        padding: '1.25rem',
                        fontSize: '1rem',
                        borderRadius: '16px',
                        boxShadow: '0 10px 25px rgba(10, 79, 102, 0.2)'
                    }}
                >
                    {predicting ? "ANALYZING..." : "GET AI PREDICTION"}
                </button>
            </form>
        </div>
    );
}
