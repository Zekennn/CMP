interface Props {
  label: string;
  value: number;
  highlight?: boolean;
}

export default function ProbabilityBar({
  label,
  value,
  highlight = false,
}: Props) {
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      {/* Label Row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '0.5rem'
      }}>
        <span style={{
          fontWeight: '600',
          fontSize: '0.95rem',
          color: highlight ? 'var(--text-primary)' : 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          {highlight && (
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: 'var(--accent)',
              boxShadow: '0 0 8px rgba(16, 185, 129, 0.6)'
            }} />
          )}
          {label}
        </span>
        <span style={{
          fontWeight: '700',
          fontSize: '1.1rem',
          color: highlight ? 'var(--accent)' : 'var(--text-muted)'
        }}>
          {value}%
        </span>
      </div>

      {/* Progress Bar */}
      <div style={{
        width: '100%',
        height: '12px',
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        overflow: 'hidden',
        position: 'relative'
      }}>
        {/* Shimmer effect */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)',
          animation: 'shimmer 2s infinite',
          backgroundSize: '200% 100%'
        }} />

        {/* Fill */}
        <div
          style={{
            width: `${value}%`,
            height: '100%',
            borderRadius: '12px',
            background: highlight
              ? 'linear-gradient(90deg, #10b981 0%, #34d399 50%, #6ee7b7 100%)'
              : 'linear-gradient(90deg, #6b7280 0%, #9ca3af 100%)',
            transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
            position: 'relative',
            boxShadow: highlight
              ? '0 0 20px rgba(16, 185, 129, 0.4)'
              : 'none'
          }}
        >
          {/* Glow on winning bar */}
          {highlight && (
            <div style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: '30px',
              height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3))',
              borderRadius: '0 12px 12px 0'
            }} />
          )}
        </div>
      </div>
    </div>
  );
}
