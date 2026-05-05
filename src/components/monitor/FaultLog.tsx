import React from 'react';
import { useTelemetryStore } from '../../store/telemetryStore';

interface FaultLogEntry {
  time: string;
  message: string;
  level: 'NORMAL' | 'DEGRADED' | 'SAFE';
}

const LEVEL_COLOR: Record<FaultLogEntry['level'], string> = {
  NORMAL: 'var(--green)',
  DEGRADED: 'var(--amber)',
  SAFE: 'var(--red)',
};

const FaultLog: React.FC = () => {
  const faultLog = useTelemetryStore((s) => s.faultLog);

  return (
    <div
      style={{
        background: 'var(--bg2)',
        padding: '10px 12px',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          fontSize: 9,
          letterSpacing: '0.2em',
          color: 'var(--green-dim)',
          opacity: 0.6,
          marginBottom: 6,
          flexShrink: 0,
        }}
      >
        EVENT LOG
      </div>
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column-reverse',
          gap: 3,
        }}
      >
        {faultLog.length === 0 ? (
          <div
            style={{
              fontSize: 10,
              color: 'var(--green-dim)',
              opacity: 0.4,
              letterSpacing: '0.1em',
            }}
          >
            NO FAULT EVENTS RECORDED
          </div>
        ) : (
          [...faultLog].reverse().map((entry, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: 8,
                fontSize: 10,
                lineHeight: 1.4,
                flexShrink: 0,
                padding: '3px 6px 3px 8px',
                borderLeft: `2px solid ${LEVEL_COLOR[entry.level]}`,
                background: idx === 0
                  ? entry.level === 'SAFE'
                    ? 'rgba(255,45,45,0.06)'
                    : entry.level === 'DEGRADED'
                    ? 'rgba(255,179,0,0.06)'
                    : 'rgba(0,255,65,0.04)'
                  : 'transparent',
                borderRadius: '0 2px 2px 0',
              }}
            >
              <span style={{ color: 'var(--green-dim)', opacity: 0.5, whiteSpace: 'nowrap' }}>
                {new Date(entry.time).toLocaleTimeString()}
              </span>
              <span
                style={{
                  color: LEVEL_COLOR[entry.level],
                  whiteSpace: 'nowrap',
                  fontWeight: 700,
                  opacity: entry.level === 'NORMAL' ? 0.7 : 1,
                }}
              >
                [{entry.level}]
              </span>
              <span style={{ color: 'var(--green)', opacity: 0.85 }}>{entry.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default React.memo(FaultLog);
