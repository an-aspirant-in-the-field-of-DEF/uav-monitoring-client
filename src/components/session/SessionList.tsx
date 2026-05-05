import React, { useState } from 'react';
import type { FlightSession } from '../../types/telemetry';

interface SessionListProps {
  sessions: FlightSession[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}

const PAGE_SIZE = 8;

function formatDuration(start: string, end: string | null): string {
  if (!end) return 'ACTIVE';
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${m.toString().padStart(2, '0')}m`;
  return `${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
}

function fmtTime(iso: string): string {
  return new Date(iso).toLocaleString('ko-KR', {
    month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
  });
}

const COL = '64px 1fr 1fr 100px 84px';

const ColHeader: React.FC<{ label: string }> = ({ label }) => (
  <div
    style={{
      padding: '7px 12px',
      fontSize: 10,
      letterSpacing: '0.22em',
      color: 'var(--green-dim)',
      opacity: 0.75,
      background: 'var(--bg3)',
      userSelect: 'none',
    }}
  >
    {label}
  </div>
);

const SessionList: React.FC<SessionListProps> = ({ sessions, selectedId, onSelect }) => {
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(sessions.length / PAGE_SIZE));
  // clamp page when sessions change
  const safePage = Math.min(page, totalPages - 1);
  const pageSlice = sessions.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  if (sessions.length === 0) {
    return (
      <div
        style={{
          fontSize: 12,
          letterSpacing: '0.12em',
          color: 'var(--green-dim)',
          opacity: 0.4,
          padding: '14px 0',
        }}
      >
        NO SESSIONS FOUND FOR THIS DEVICE
      </div>
    );
  }

  return (
    <div style={{ width: '100%', fontFamily: 'var(--font-mono)' }}>
      {/* ── table header ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: COL,
          gap: 1,
          background: 'var(--border)',
          marginBottom: 1,
        }}
      >
        {['#', 'START', 'END', 'DURATION', 'STATUS'].map((h) => (
          <ColHeader key={h} label={h} />
        ))}
      </div>

      {/* ── rows ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {pageSlice.map((session) => {
          const isSelected = session.id === selectedId;
          const isActive   = session.end_time === null;
          const duration   = formatDuration(session.start_time, session.end_time);

          const cellBg = (highlight: boolean) =>
            highlight ? 'rgba(0,255,65,0.06)' : 'var(--bg2)';

          return (
            <button
              key={session.id}
              onClick={() => onSelect(session.id)}
              style={{
                display: 'block',
                width: '100%',
                background: isSelected ? 'rgba(0,255,65,0.06)' : 'var(--bg2)',
                border: 'none',
                borderLeft: `2px solid ${
                  isSelected ? 'var(--green)' : isActive ? 'var(--amber)' : 'transparent'
                }`,
                cursor: 'pointer',
                fontFamily: 'var(--font-mono)',
                transition: 'background 0.12s',
                textAlign: 'left',
                padding: 0,
              }}
              onMouseEnter={(e) => {
                if (!isSelected)
                  (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,255,65,0.04)';
              }}
              onMouseLeave={(e) => {
                if (!isSelected)
                  (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg2)';
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: COL,
                  gap: 1,
                  background: 'var(--border)',
                }}
              >
                {/* # */}
                <div style={{ background: cellBg(isSelected), padding: '10px 12px' }}>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: isSelected ? 700 : 400,
                      color: isSelected ? 'var(--green)' : 'var(--green-dim)',
                      letterSpacing: '0.05em',
                    }}
                  >
                    {session.id}
                  </span>
                </div>

                {/* START */}
                <div style={{ background: cellBg(isSelected), padding: '10px 12px' }}>
                  <span style={{ fontSize: 12, color: 'var(--green-dim)', letterSpacing: '0.04em' }}>
                    {fmtTime(session.start_time)}
                  </span>
                </div>

                {/* END */}
                <div style={{ background: cellBg(isSelected), padding: '10px 12px' }}>
                  <span
                    style={{
                      fontSize: 12,
                      color: isActive ? 'var(--amber)' : 'var(--green-dim)',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {session.end_time ? fmtTime(session.end_time) : '— ONGOING'}
                  </span>
                </div>

                {/* DURATION */}
                <div style={{ background: cellBg(isSelected), padding: '10px 12px' }}>
                  <span
                    style={{
                      fontSize: 12,
                      color: isActive ? 'var(--amber)' : 'var(--green-mid)',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {duration}
                  </span>
                </div>

                {/* STATUS */}
                <div
                  style={{
                    background: cellBg(isSelected),
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {isActive ? (
                    <span
                      style={{
                        fontSize: 10,
                        letterSpacing: '0.1em',
                        color: 'var(--amber)',
                        border: '1px solid var(--amber)',
                        borderRadius: 2,
                        padding: '2px 7px',
                        fontWeight: 700,
                      }}
                    >
                      ACTIVE
                    </span>
                  ) : (
                    <span
                      style={{
                        fontSize: 10,
                        letterSpacing: '0.1em',
                        color: 'var(--green-dim)',
                        opacity: 0.5,
                      }}
                    >
                      ENDED
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ── pagination controls ── */}
      {totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 8,
            paddingTop: 8,
            borderTop: '1px solid var(--border)',
          }}
        >
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={safePage === 0}
            style={{
              background: 'none',
              border: '1px solid var(--border-bright)',
              borderRadius: 2,
              color: safePage === 0 ? 'var(--green-dark)' : 'var(--green-dim)',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.1em',
              padding: '3px 10px',
              cursor: safePage === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            ◄ PREV
          </button>

          <span
            style={{
              fontSize: 10,
              letterSpacing: '0.15em',
              color: 'var(--green-dim)',
              opacity: 0.7,
              fontFamily: 'var(--font-mono)',
            }}
          >
            PAGE &nbsp;
            <span style={{ color: 'var(--green)', fontWeight: 700 }}>{safePage + 1}</span>
            &nbsp;/&nbsp;{totalPages}
          </span>

          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={safePage === totalPages - 1}
            style={{
              background: 'none',
              border: '1px solid var(--border-bright)',
              borderRadius: 2,
              color: safePage === totalPages - 1 ? 'var(--green-dark)' : 'var(--green-dim)',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.1em',
              padding: '3px 10px',
              cursor: safePage === totalPages - 1 ? 'not-allowed' : 'pointer',
            }}
          >
            NEXT ►
          </button>

          <span
            style={{
              marginLeft: 'auto',
              fontSize: 9,
              letterSpacing: '0.1em',
              color: 'var(--green-dim)',
              opacity: 0.45,
            }}
          >
            {sessions.length} TOTAL
          </span>
        </div>
      )}
    </div>
  );
};

export default React.memo(SessionList);
