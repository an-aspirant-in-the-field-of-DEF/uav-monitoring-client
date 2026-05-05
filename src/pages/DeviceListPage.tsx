import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDevices } from '../api/deviceApi';
import type { Device } from '../types/telemetry';
import PageHeader from '../components/common/PageHeader';

// ─── helpers ─────────────────────────────────────────────
function timeAgo(iso: string | null): string {
  if (!iso) return 'NEVER';
  const sec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (sec < 5)  return 'JUST NOW';
  if (sec < 60) return `${sec}s AGO`;
  const m = Math.floor(sec / 60);
  if (m < 60)   return `${m}m AGO`;
  const h = Math.floor(m / 60);
  return `${h}h AGO`;
}

// ─── summary bar ─────────────────────────────────────────
const SummaryBar: React.FC<{ devices: Device[] }> = ({ devices }) => {
  const online  = devices.filter((d) => d.status === 'ONLINE').length;
  const offline = devices.length - online;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        padding: '8px 24px',
        background: 'var(--bg2)',
        borderBottom: '1px solid var(--border)',
        fontFamily: 'var(--font-mono)',
        fontSize: 10,
        letterSpacing: '0.15em',
        flexShrink: 0,
      }}
    >
      <span style={{ color: 'var(--green-dim)', opacity: 0.6 }}>
        TOTAL &nbsp;<span style={{ color: 'var(--green)', fontWeight: 700 }}>{devices.length}</span>
      </span>
      <span style={{ color: 'var(--border-bright)' }}>|</span>
      <span style={{ color: 'var(--green-dim)', opacity: 0.6 }}>
        ONLINE &nbsp;<span style={{ color: 'var(--green)', fontWeight: 700 }}>{online}</span>
      </span>
      <span style={{ color: 'var(--border-bright)' }}>|</span>
      <span style={{ color: 'var(--green-dim)', opacity: 0.6 }}>
        OFFLINE &nbsp;
        <span style={{ color: offline > 0 ? 'var(--red)' : 'var(--green-dim)', fontWeight: 700 }}>
          {offline}
        </span>
      </span>
      <span style={{ marginLeft: 'auto', color: 'var(--green-dim)', opacity: 0.35, fontSize: 9 }}>
        ↺ AUTO-REFRESH 2s
      </span>
    </div>
  );
};

// ─── device card ─────────────────────────────────────────
const DeviceCard: React.FC<{ device: Device; onClick: () => void }> = ({ device, onClick }) => {
  const isOnline = device.status === 'ONLINE';

  return (
    <button
      onClick={onClick}
      style={{
        background: 'var(--bg2)',
        border: 'none',
        borderLeft: `3px solid ${isOnline ? 'var(--green)' : 'var(--green-dark)'}`,
        padding: 0,
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: 'var(--font-mono)',
        transition: 'background 0.15s, border-left-color 0.15s',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg3)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg2)';
      }}
    >
      {/* radial glow — online only */}
      {isOnline && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at top left, rgba(0,255,65,0.05) 0%, transparent 65%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* ── main content ── */}
      <div style={{ padding: '18px 20px 14px', flex: 1 }}>
        {/* top row: status dot + badge + action hint */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 14,
          }}
        >
          <div
            className={isOnline ? 'pulse-dot' : 'pulse-dot danger'}
            style={{ flexShrink: 0 }}
          />
          <span
            style={{
              fontSize: 10,
              letterSpacing: '0.18em',
              fontWeight: 700,
              color: isOnline ? 'var(--green)' : 'var(--red)',
            }}
          >
            {device.status}
          </span>
          <span
            style={{
              marginLeft: 'auto',
              fontSize: 9,
              letterSpacing: '0.1em',
              color: isOnline ? 'var(--green-dim)' : 'var(--green-dark)',
              opacity: isOnline ? 0.7 : 0.5,
            }}
          >
            {isOnline ? '▶ MONITOR' : '▷ SESSIONS'}
          </span>
        </div>

        {/* device name */}
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: '0.12em',
            color: isOnline ? 'var(--green)' : 'var(--green-dim)',
            marginBottom: 4,
            opacity: isOnline ? 1 : 0.6,
          }}
        >
          {device.name || device.device_id}
        </div>

        {/* device id */}
        <div
          style={{
            fontSize: 10,
            letterSpacing: '0.08em',
            color: 'var(--green-dim)',
            opacity: 0.5,
          }}
        >
          {device.device_id}
        </div>
      </div>

      {/* ── footer row ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '7px 20px',
          borderTop: '1px solid var(--border)',
          background: isOnline ? 'rgba(0,255,65,0.02)' : 'transparent',
        }}
      >
        <span style={{ fontSize: 9, letterSpacing: '0.1em', color: 'var(--green-dim)', opacity: 0.45 }}>
          LAST SEEN
        </span>
        <span
          style={{
            fontSize: 10,
            letterSpacing: '0.1em',
            color: isOnline ? 'var(--green)' : 'var(--green-dim)',
            opacity: isOnline ? 0.9 : 0.45,
            fontWeight: isOnline ? 700 : 400,
          }}
        >
          {timeAgo(device.last_seen_at)}
        </span>
      </div>
    </button>
  );
};

// ─── empty / loading states ───────────────────────────────
const EmptyState: React.FC<{ loading: boolean }> = ({ loading }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 20,
      flex: 1,
      opacity: 0.45,
      userSelect: 'none',
    }}
  >
    <svg width={80} height={80} viewBox="0 0 80 80" fill="none">
      <path d="M6,18 L6,6 L18,6"   stroke="var(--green)" strokeWidth={1.8} />
      <path d="M62,6 L74,6 L74,18" stroke="var(--green)" strokeWidth={1.8} />
      <path d="M74,62 L74,74 L62,74" stroke="var(--green)" strokeWidth={1.8} />
      <path d="M18,74 L6,74 L6,62"  stroke="var(--green)" strokeWidth={1.8} />
      <circle cx={40} cy={40} r={22} stroke="var(--green)" strokeWidth={0.8} />
      <circle cx={40} cy={40} r={10} stroke="var(--green)" strokeWidth={0.5} />
      <circle cx={40} cy={40} r={2} fill="var(--green)" />
      <line x1={40} y1={12} x2={40} y2={19} stroke="var(--green)" strokeWidth={1.2} />
      <line x1={40} y1={61} x2={40} y2={68} stroke="var(--green)" strokeWidth={1.2} />
      <line x1={12} y1={40} x2={19} y2={40} stroke="var(--green)" strokeWidth={1.2} />
      <line x1={61} y1={40} x2={68} y2={40} stroke="var(--green)" strokeWidth={1.2} />
    </svg>
    <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.28em',
          color: 'var(--green)',
          animation: loading ? 'pulse 1s ease-in-out infinite' : 'none',
        }}
      >
        {loading ? 'SCANNING NETWORK...' : 'NO DEVICES FOUND'}
      </div>
      <div style={{ fontSize: 9, letterSpacing: '0.15em', color: 'var(--green-dim)' }}>
        {loading
          ? 'SEARCHING FOR REGISTERED UAV UNITS'
          : 'NO UAV UNITS REGISTERED ON THIS SERVER'}
      </div>
    </div>
  </div>
);

// ─── DeviceListPage ───────────────────────────────────────
const DeviceListPage: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDevices = useCallback(async () => {
    try {
      const data = await getDevices();
      setDevices(data);
    } catch {
      // silently fail on poll errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDevices();
    const interval = setInterval(fetchDevices, 2000);
    return () => clearInterval(interval);
  }, [fetchDevices]);

  const handleDeviceClick = (device: Device) => {
    if (device.status === 'ONLINE') {
      navigate(`/monitor/${device.device_id}`);
    } else {
      navigate(`/sessions/${device.device_id}`);
    }
  };

  // sort: ONLINE first, then by device_id
  const sorted = [...devices].sort((a, b) => {
    if (a.status === b.status) return a.device_id.localeCompare(b.device_id);
    return a.status === 'ONLINE' ? -1 : 1;
  });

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
      <PageHeader title="UAV TACTICAL MONITOR — DEVICE REGISTRY" />

      {!loading && devices.length > 0 && <SummaryBar devices={devices} />}

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          padding: loading || devices.length === 0 ? 0 : '20px 24px',
        }}
      >
        {loading || devices.length === 0 ? (
          <EmptyState loading={loading} />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 480px))',
              gap: 1,
              background: 'var(--bg)',
            }}
          >
            {sorted.map((device) => (
              <DeviceCard
                key={device.device_id}
                device={device}
                onClick={() => handleDeviceClick(device)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeviceListPage;
