import React from 'react';
import { useTelemetryStore } from '../../store/telemetryStore';

const CARDINALS: Record<number, string> = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
const VW    = 300;
const VH    = 44;
const RANGE = 60;

// 스토어 직접 구독, props 없음
const HeadingTape: React.FC = () => {
  const heading = useTelemetryStore((s) => s.latest?.heading ?? 0);

  const startDeg = heading - RANGE / 2;
  const firstTick = Math.ceil(startDeg / 5) * 5;
  const endDeg   = heading + RANGE / 2;

  const ticks: React.ReactNode[] = [];
  for (let d = firstTick; d <= endDeg; d += 5) {
    const norm   = ((d % 360) + 360) % 360;
    const x      = ((d - startDeg) / RANGE) * VW;
    const isMajor = d % 10 === 0;
    const isCard  = norm % 90 === 0;

    ticks.push(
      <g key={d}>
        <line
          x1={x} y1={VH}
          x2={x} y2={isMajor ? VH - 14 : VH - 7}
          stroke={isMajor ? '#00C032' : '#003810'}
          strokeWidth={isMajor ? 1.5 : 1}
        />
        {isMajor && (
          <text
            x={x} y={VH - 18}
            textAnchor="middle"
            fill={isCard ? '#00FF41' : '#00801A'}
            fontSize={isCard ? 12 : 9}
            fontFamily="Share Tech Mono, monospace"
            fontWeight={isCard ? 700 : 400}
          >
            {isCard ? CARDINALS[norm] : norm}
          </text>
        )}
      </g>,
    );
  }

  const hdgStr = Math.round(((heading % 360) + 360) % 360)
    .toString()
    .padStart(3, '0');

  return (
    <div style={{ background: 'var(--bg2)', position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
      <span style={{ position: 'absolute', top: 5, left: 10, fontSize: 9, letterSpacing: '0.2em', color: 'var(--green-dim)', opacity: 0.6, pointerEvents: 'none', zIndex: 2 }}>
        HEADING
      </span>
      <span style={{ position: 'absolute', top: 4, right: 10, fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 700, letterSpacing: '0.12em', color: 'var(--green)', pointerEvents: 'none', zIndex: 2 }}>
        {hdgStr}°
      </span>
      <svg viewBox={`0 0 ${VW} ${VH}`} width="100%" height={`${VH}px`} style={{ display: 'block' }} preserveAspectRatio="none">
        {ticks}
        <line x1={VW / 2} y1={0} x2={VW / 2} y2={VH} stroke="rgba(0,255,65,0.15)" strokeWidth={0.8} />
        <polygon points={`${VW / 2},${VH - 1} ${VW / 2 - 6},${VH - 13} ${VW / 2 + 6},${VH - 13}`} fill="#00FF41" />
      </svg>
    </div>
  );
};

export default React.memo(HeadingTape);
