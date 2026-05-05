import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSessions, getSessionTelemetry, getSessionFaults } from '../api/sessionApi';
import type { FlightSession, TelemetryMessage, FaultEvent } from '../types/telemetry';
import PageHeader from '../components/common/PageHeader';
import SessionList from '../components/session/SessionList';
import SessionChart from '../components/session/SessionChart';

// ─── small reusable button style ────────────────────────
const navBtnStyle: React.CSSProperties = {
  background: 'none',
  border: '1px solid var(--border-bright)',
  borderRadius: 2,
  color: 'var(--green-dim)',
  fontFamily: 'var(--font-mono)',
  fontSize: 9,
  letterSpacing: '0.12em',
  padding: '3px 10px',
  cursor: 'pointer',
};

// ─── empty state: tactical crosshair graphic ─────────────
const EmptyState: React.FC<{ deviceId: string; count: number }> = ({ deviceId, count }) => (
  <div
    style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 24,
      opacity: 0.5,
      userSelect: 'none',
    }}
  >
    {/* crosshair / target graphic */}
    <svg width={96} height={96} viewBox="0 0 96 96" fill="none">
      {/* corner brackets */}
      <path d="M8,24 L8,8 L24,8"   stroke="var(--green)" strokeWidth={1.8} />
      <path d="M72,8 L88,8 L88,24" stroke="var(--green)" strokeWidth={1.8} />
      <path d="M88,72 L88,88 L72,88" stroke="var(--green)" strokeWidth={1.8} />
      <path d="M24,88 L8,88 L8,72"  stroke="var(--green)" strokeWidth={1.8} />
      {/* outer ring */}
      <circle cx={48} cy={48} r={28} stroke="var(--green)" strokeWidth={0.8} />
      {/* inner ring */}
      <circle cx={48} cy={48} r={14} stroke="var(--green)" strokeWidth={0.5} />
      {/* center dot */}
      <circle cx={48} cy={48} r={2.5} fill="var(--green)" />
      {/* cardinal ticks */}
      <line x1={48} y1={14} x2={48} y2={22} stroke="var(--green)" strokeWidth={1.2} />
      <line x1={48} y1={74} x2={48} y2={82} stroke="var(--green)" strokeWidth={1.2} />
      <line x1={14} y1={48} x2={22} y2={48} stroke="var(--green)" strokeWidth={1.2} />
      <line x1={74} y1={48} x2={82} y2={48} stroke="var(--green)" strokeWidth={1.2} />
    </svg>

    <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.28em',
          color: 'var(--green)',
        }}
      >
        SELECT MISSION SESSION
      </div>
      <div
        style={{
          fontSize: 9,
          letterSpacing: '0.15em',
          color: 'var(--green-dim)',
        }}
      >
        CHOOSE A SESSION FROM THE LIST ABOVE TO VIEW TELEMETRY
      </div>
      <div
        style={{
          fontSize: 9,
          letterSpacing: '0.12em',
          color: 'var(--green-dim)',
          opacity: 0.55,
          marginTop: 4,
        }}
      >
        DEVICE: {deviceId} &nbsp;|&nbsp; {count} SESSION{count !== 1 ? 'S' : ''} ON RECORD
      </div>
    </div>
  </div>
);

// ─── loading spinner row ─────────────────────────────────
const LoadingRow: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
      fontSize: 10,
      letterSpacing: '0.2em',
      color: 'var(--green-dim)',
      opacity: 0.5,
      animation: 'pulse 1s ease-in-out infinite',
    }}
  >
    ▶ {text}
  </div>
);

// ─── SessionPage ─────────────────────────────────────────
const SessionPage: React.FC = () => {
  const { deviceId } = useParams<{ deviceId: string }>();
  const navigate = useNavigate();

  const [sessions,      setSessions]      = useState<FlightSession[]>([]);
  const [selectedId,    setSelectedId]    = useState<number | null>(null);
  const [telemetry,     setTelemetry]     = useState<TelemetryMessage[]>([]);
  const [faults,        setFaults]        = useState<FaultEvent[]>([]);
  const [loadingList,   setLoadingList]   = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    if (!deviceId) return;
    const fetchSessions = async () => {
      try {
        const data = await getSessions();
        setSessions(data.filter((s) => s.device_id === deviceId));
      } catch {
        // ignore
      } finally {
        setLoadingList(false);
      }
    };
    fetchSessions();
  }, [deviceId]);

  const handleSelect = useCallback(async (id: number) => {
    setSelectedId(id);
    setLoadingDetail(true);
    setTelemetry([]);
    setFaults([]);
    try {
      const [tel, flt] = await Promise.all([
        getSessionTelemetry(id),
        getSessionFaults(id),
      ]);
      setTelemetry(tel);
      setFaults(flt);
    } catch {
      // ignore
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  const safeDeviceId = deviceId ?? '';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'var(--font-mono)',
        color: 'var(--green)',
      }}
    >
      {/* ── header ── */}
      <PageHeader
        title={`SESSION HISTORY — ${safeDeviceId}`}
        showBack
        rightContent={
          <button
            onClick={() => navigate(`/monitor/${safeDeviceId}`)}
            style={navBtnStyle}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--green)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--green-dim)'; }}
          >
            MONITOR →
          </button>
        }
      />

      {/* ── session list panel (full-width, compact) ── */}
      <div
        style={{
          flexShrink: 0,
          background: 'var(--bg2)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        {/* panel label row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '8px 16px 6px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <span
            style={{
              fontSize: 9,
              letterSpacing: '0.22em',
              color: 'var(--green-dim)',
              opacity: 0.7,
            }}
          >
            FLIGHT SESSIONS
          </span>
          {!loadingList && (
            <span
              style={{
                fontSize: 9,
                letterSpacing: '0.1em',
                color: 'var(--green-mid)',
                opacity: 0.6,
              }}
            >
              {sessions.length} RECORD{sessions.length !== 1 ? 'S' : ''}
            </span>
          )}
        </div>

        {/* list content */}
        <div style={{ padding: '8px 16px 12px' }}>
          {loadingList ? (
            <div
              style={{
                fontSize: 10,
                letterSpacing: '0.15em',
                color: 'var(--green-dim)',
                opacity: 0.45,
                padding: '8px 0',
                animation: 'pulse 1s ease-in-out infinite',
              }}
            >
              ▶ LOADING SESSIONS...
            </div>
          ) : (
            <SessionList
              sessions={sessions}
              selectedId={selectedId}
              onSelect={handleSelect}
            />
          )}
        </div>
      </div>

      {/* ── detail panel (fills remaining height) ── */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'auto',
          minHeight: 0,
        }}
      >
        {selectedId === null ? (
          <EmptyState deviceId={safeDeviceId} count={sessions.length} />
        ) : loadingDetail ? (
          <LoadingRow text="FETCHING MISSION DATA..." />
        ) : (
          <div style={{ padding: '20px 24px' }}>
            {/* detail header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                marginBottom: 16,
                paddingBottom: 10,
                borderBottom: '1px solid var(--border)',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  color: 'var(--green)',
                }}
              >
                SESSION #{selectedId}
              </span>
              <span
                style={{
                  fontSize: 9,
                  letterSpacing: '0.1em',
                  color: 'var(--green-dim)',
                  opacity: 0.6,
                }}
              >
                {telemetry.length} TELEMETRY POINTS &nbsp;|&nbsp; {faults.length} FAULT EVENT{faults.length !== 1 ? 'S' : ''}
              </span>
            </div>
            <SessionChart telemetry={telemetry} faults={faults} />
          </div>
        )}
      </div>
    </div>
  );
};

export default SessionPage;
