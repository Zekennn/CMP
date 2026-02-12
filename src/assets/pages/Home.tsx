import { useState, useEffect } from "react";
import PredictionForm from "../components/PredictionForm";
import type { Match } from "../../types";
import { fetchVenues, checkApiHealth } from "../../api";
import { T20_2026_TEAMS } from "../teamLogos";

interface Props {
  onSelect: (match: Match) => void;
}

export default function Home({ onSelect }: Props) {
  const [venues, setVenues] = useState<string[]>([]);
  const [apiConnected, setApiConnected] = useState<boolean | null>(null);

  useEffect(() => {
    async function loadData() {
      const isHealthy = await checkApiHealth();
      setApiConnected(isHealthy);

      if (isHealthy) {
        try {
          const venuesData = await fetchVenues();
          setVenues(venuesData);
        } catch (error) {
          console.error("Error loading venues:", error);
        }
      }
    }
    loadData();
  }, []);

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* Top Bar */}
      <nav style={{
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'transparent',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <img src="/app-logo.png" alt="Logo" style={{ height: '2.5rem', width: 'auto' }} />
          <h1 style={{ fontSize: '1.25rem', margin: 0, letterSpacing: '0.05em' }}>
            CRICKET <span style={{ fontWeight: 400 }}>PREDICTOR</span>
          </h1>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.5rem 1.25rem',
          background: 'rgba(14, 110, 133, 0.15)',
          border: '1px solid rgba(14, 110, 133, 0.2)',
          borderRadius: '50px',
          fontSize: '0.85rem',
          color: 'var(--primary)'
        }}>
          <span style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: apiConnected ? 'var(--accent)' : 'var(--danger)',
            boxShadow: apiConnected ? '0 0 10px var(--accent)' : 'none'
          }} />
          <span>ML Model Connected</span>
          <span style={{ color: 'rgba(14, 110, 133, 0.4)' }}>•</span>
          <span>{T20_2026_TEAMS.length} Teams Available</span>
        </div>
      </nav>

      <div className="container">
        {/* Back navigation placeholder if needed */}
        <div style={{ marginBottom: '2rem' }}>
          <button className="ghost" style={{ fontSize: '1rem', paddingLeft: 0, color: 'var(--primary)', fontWeight: 600 }}>
            &lt; Back
          </button>
        </div>

        {/* Prediction Form Section */}
        <div className="animate-fadeInUp" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <PredictionForm
            venues={venues}
            onPredict={onSelect}
          />
        </div>

        {/* Quick Stats or Info could go here as per reference footer design */}
        <div style={{
          marginTop: '4rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2rem'
        }}>
          <div className="glass-card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ width: '4px', height: '24px', background: 'var(--primary)', borderRadius: '2px' }} />
              <h3 style={{ margin: 0, textTransform: 'uppercase', fontSize: '1rem' }}>Model Info</h3>
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span>Model Type</span>
                <span style={{ fontWeight: 600, color: 'var(--primary)' }}>XGBoost</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span>Confidence</span>
                <span style={{ fontWeight: 600, color: 'var(--primary)' }}>95%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Prediction Source</span>
                <span style={{ fontWeight: 600, color: 'var(--primary)' }}>Live API</span>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ width: '4px', height: '24px', background: 'var(--primary)', borderRadius: '2px' }} />
              <h3 style={{ margin: 0, textTransform: 'uppercase', fontSize: '1rem' }}>Prediction Features</h3>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {['TEAM STATISTICS', 'VENUE ANALYSIS', 'HISTORICAL DATA', 'WIN PROBABILITY', 'SCORE PREDICTION'].map(feat => (
                <span key={feat} style={{
                  background: 'var(--primary)',
                  color: 'white',
                  padding: '0.4rem 0.8rem',
                  borderRadius: '50px',
                  fontSize: '0.7rem',
                  fontWeight: 600
                }}>
                  {feat}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
