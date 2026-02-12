import type { Match } from "../../types";
import { getTeamLogo } from "../teamLogos";

interface Props {
  match: Match;
  onClick: () => void;
}

// Team Colors for fallback stylized logos
const teamColors: Record<string, { primary: string; secondary: string }> = {
  "India": { primary: "#0038A8", secondary: "#FF9933" },
  "Australia": { primary: "#006400", secondary: "#FFD700" },
  "England": { primary: "#011F4B", secondary: "#CE1126" },
  "Pakistan": { primary: "#01411C", secondary: "#ffffff" },
  "South Africa": { primary: "#007A4D", secondary: "#FFB81C" },
  "New Zealand": { primary: "#000000", secondary: "#ffffff" },
  "West Indies": { primary: "#7B0031", secondary: "#ffffff" },
  "Sri Lanka": { primary: "#0032A0", secondary: "#FFBE29" },
  "Bangladesh": { primary: "#006A4E", secondary: "#F42A41" },
  "Afghanistan": { primary: "#011F4B", secondary: "#FF0000" },
};

// Team flag emojis mapping
const teamFlags: Record<string, string> = {
  "India": "🇮🇳",
  "Australia": "🇦🇺",
  "England": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
  "Pakistan": "🇵🇰",
  "South Africa": "🇿🇦",
  "New Zealand": "🇳🇿",
  "West Indies": "🌴",
  "Sri Lanka": "🇱🇰",
  "Bangladesh": "🇧🇩",
  "Afghanistan": "🇦🇫",
};

// Stage colors
const stageStyles: Record<string, { bg: string; border: string; text: string }> = {
  "Semi Final": {
    bg: "rgba(245, 158, 11, 0.15)",
    border: "rgba(245, 158, 11, 0.4)",
    text: "#fbbf24"
  },
  "Quarter Final": {
    bg: "rgba(139, 92, 246, 0.15)",
    border: "rgba(139, 92, 246, 0.4)",
    text: "#a78bfa"
  },
  "Final": {
    bg: "rgba(239, 68, 68, 0.15)",
    border: "rgba(239, 68, 68, 0.4)",
    text: "#f87171"
  },
  "Group Stage": {
    bg: "rgba(99, 102, 241, 0.15)",
    border: "rgba(99, 102, 241, 0.4)",
    text: "#818cf8"
  },
};

const TeamLogo = ({ team, size = "2.5rem" }: { team: string, size?: string }) => {
  const logoPath = getTeamLogo(team);
  const colors = teamColors[team] || { primary: "var(--primary)", secondary: "var(--accent)" };
  const initials = team.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  return (
    <div style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: logoPath ? 'transparent' : `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: `calc(${size} * 0.4)`,
      fontWeight: '700',
      color: 'white',
      boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
      border: '2px solid rgba(255,255,255,0.1)',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {logoPath ? (
        <img
          src={logoPath}
          alt={team}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          onError={(e) => {
            // Fallback if image fails to load
            (e.target as HTMLImageElement).style.display = 'none';
            (e.target as HTMLImageElement).parentElement!.style.background = `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`;
            (e.target as HTMLImageElement).parentElement!.innerText = initials || teamFlags[team] || "🏏";
          }}
        />
      ) : (
        initials || teamFlags[team] || "🏏"
      )}
    </div>
  );
};

export default function MatchCard({ match, onClick }: Props) {
  const stage = stageStyles[match.stage] || stageStyles["Group Stage"];

  return (
    <div
      onClick={onClick}
      className="glass-card"
      style={{
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Glow effect on hover */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.1) 0%, transparent 70%)',
        opacity: 0,
        transition: 'opacity 0.4s ease',
        pointerEvents: 'none',
      }} className="glow-overlay" />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header Row - Stage Badge & Live indicator */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem'
        }}>
          <span style={{
            padding: '0.35rem 0.85rem',
            fontSize: '0.7rem',
            fontWeight: '600',
            borderRadius: '20px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            background: stage.bg,
            border: `1px solid ${stage.border}`,
            color: stage.text,
          }}>
            {match.stage}
          </span>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.75rem',
            color: 'var(--text-muted)'
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#10b981',
              animation: 'pulse 2s infinite'
            }} />
            Live Prediction
          </div>
        </div>

        {/* Teams Section */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.25rem'
        }}>
          {/* Team A */}
          <div style={{
            flex: 1,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <TeamLogo team={match.teamA} size="3.5rem" />
            <span style={{
              fontWeight: '600',
              fontSize: '1.1rem',
              color: 'var(--text-primary)'
            }}>
              {match.teamA}
            </span>
          </div>

          {/* VS Badge */}
          <div style={{
            padding: '0.5rem 1rem',
            background: 'var(--gradient-primary)',
            borderRadius: '12px',
            fontWeight: '700',
            fontSize: '0.85rem',
            color: 'white',
            boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)',
          }}>
            VS
          </div>

          {/* Team B */}
          <div style={{
            flex: 1,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <TeamLogo team={match.teamB} size="3.5rem" />
            <span style={{
              fontWeight: '600',
              fontSize: '1.1rem',
              color: 'var(--text-primary)'
            }}>
              {match.teamB}
            </span>
          </div>
        </div>

        {/* Venue & Details */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem',
          background: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '12px',
          marginTop: '0.5rem'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: 'var(--text-secondary)',
            fontSize: '0.9rem'
          }}>
            <span>📍</span>
            <span>{match.venue}</span>
          </div>

          <button
            style={{
              background: 'var(--gradient-primary)',
              border: 'none',
              padding: '0.5rem 1.25rem',
              borderRadius: '8px',
              color: 'white',
              fontWeight: '600',
              fontSize: '0.8rem',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 2px 10px rgba(99, 102, 241, 0.3)',
            }}
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
          >
            View Prediction →
          </button>
        </div>
      </div>

      <style>{`
        .glass-card:hover .glow-overlay {
          opacity: 1 !important;
        }
      `}</style>
    </div>
  );
}
