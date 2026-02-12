import type { Prediction } from "../../types";
import ProbabilityBar from "./ProbabilityBar";

interface Props {
  prediction: Prediction;
}

export default function PredictionPanel({ prediction }: Props) {
  return (
    <div style={{ padding: '0 0.5rem' }}>
      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '1.5rem',
        marginBottom: '3rem'
      }}>
        <div className="glass-card" style={{
          padding: '2.5rem',
          textAlign: 'center',
          borderColor: 'transparent'
        }}>
          <p style={{
            color: 'var(--text-muted)',
            fontSize: '0.8rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '1rem'
          }}>
            Predicted Score
          </p>
          <p style={{
            fontSize: '3.5rem',
            fontWeight: 700,
            color: 'var(--primary)',
            margin: 0,
            lineHeight: 1
          }}>
            {prediction.predictedScore}
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem', fontWeight: 600 }}>runs</p>
        </div>

        <div className="glass-card" style={{
          padding: '2.5rem',
          textAlign: 'center',
          borderColor: 'transparent'
        }}>
          <p style={{
            color: 'var(--text-muted)',
            fontSize: '0.8rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '1rem'
          }}>
            Model Confidence
          </p>
          <p style={{
            fontSize: '3.5rem',
            fontWeight: 700,
            color: 'var(--primary)',
            margin: 0,
            lineHeight: 1
          }}>
            {prediction.confidence || 95}%
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem', fontWeight: 600 }}>Accuuracy</p>
        </div>
      </div>

      {/* Win Probability Section */}
      <div style={{
        background: 'rgba(14, 110, 133, 0.03)',
        padding: '2rem',
        borderRadius: '24px',
        border: '1px solid rgba(14, 110, 133, 0.05)'
      }}>
        <h4 style={{
          fontSize: '0.85rem',
          fontWeight: 700,
          marginBottom: '2rem',
          color: 'var(--primary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em'
        }}>
          Win Probability
        </h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <ProbabilityBar
            label={prediction.teamA}
            value={prediction.teamAProb}
            highlight={prediction.teamAProb > prediction.teamBProb}
          />

          <ProbabilityBar
            label={prediction.teamB}
            value={prediction.teamBProb}
            highlight={prediction.teamBProb > prediction.teamAProb}
          />
        </div>
      </div>

      {/* Info Notice */}
      <div style={{
        marginTop: '3rem',
        padding: '1.25rem',
        background: 'var(--primary)',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.75rem',
        color: 'white',
        fontSize: '0.9rem'
      }}>
        <span style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          border: '1px solid white',
          fontSize: '0.75rem',
          fontWeight: 700
        }}>i</span>
        Predictions are based on historical data and ML models. For entertainment purposes only.
      </div>
    </div>
  );
}
