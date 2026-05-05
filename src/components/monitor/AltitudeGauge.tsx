import React from 'react';

interface AltitudeGaugeProps {
  alt: number;
}

const MAX_ALT = 3000;

const AltitudeGauge: React.FC<AltitudeGaugeProps> = ({ alt }) => {
  const percent = Math.min(Math.max(alt / MAX_ALT, 0), 1);

  const cx = 60;
  const cy = 60;
  const r = 48;
  const needleAngle = Math.PI - percent * Math.PI;

  const arcPath = (from: number, to: number) => {
    const x1 = cx + r * Math.cos(from);
    const y1 = cy + r * Math.sin(from);
    const x2 = cx + r * Math.cos(to);
    const y2 = cy + r * Math.sin(to);
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };

  const zones = [
    { from: Math.PI,        to: Math.PI * 2 / 3,  color: '#00FF41' },
    { from: Math.PI * 2/3,  to: Math.PI / 3,       color: '#FFB300' },
    { from: Math.PI / 3,    to: 0,                 color: '#FF2D2D' },
  ];

  const nx = cx + (r - 10) * Math.cos(needleAngle);
  const ny = cy + (r - 10) * Math.sin(needleAngle);

  return (
    <div
      style={{
        background: 'var(--bg3)',
        border: '1px solid var(--border)',
        borderRadius: 2,
        padding: '10px 12px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontSize: 9,
          letterSpacing: '0.18em',
          color: 'var(--green-dim)',
          opacity: 0.6,
          marginBottom: 4,
        }}
      >
        ALTITUDE
      </div>
      <svg viewBox="0 0 120 70" style={{ width: '100%', maxWidth: 160 }}>
        <path d={arcPath(Math.PI, 0)} fill="none" stroke="var(--green-dark)" strokeWidth="10" />
        {zones.map((z, i) => (
          <path
            key={i}
            d={arcPath(z.from, z.to)}
            fill="none"
            stroke={z.color}
            strokeWidth="10"
            opacity="0.8"
          />
        ))}
        <line
          x1={cx} y1={cy} x2={nx} y2={ny}
          stroke="var(--green)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r="3" fill="var(--green)" />
      </svg>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 16,
          fontWeight: 700,
          color: 'var(--green)',
        }}
      >
        {alt.toFixed(0)}<span style={{ fontSize: 10, marginLeft: 4, color: 'var(--green-mid)' }}>m</span>
      </div>
      <div style={{ fontSize: 9, color: 'var(--green-mid)', opacity: 0.5, marginTop: 2 }}>
        MAX {MAX_ALT}m
      </div>
    </div>
  );
};

export default React.memo(AltitudeGauge);
