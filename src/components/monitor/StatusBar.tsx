import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LogoutModal from '../common/LogoutModal';
import { useTelemetryStore } from '../../store/telemetryStore';
import type { DeviceStatus, SysState } from '../../types/telemetry';

interface StatusBarProps {
  deviceId: string;
  deviceStatus: DeviceStatus;
  wsConnected: boolean;
}

const SYS_STATE_LABEL: Record<SysState, string> = {
  0: 'NORMAL',
  1: 'DEGRADED',
  2: 'SAFE',
};

const SYS_STATE_COLOR: Record<SysState, string> = {
  0: 'var(--green)',
  1: 'var(--amber)',
  2: 'var(--red)',
};

const navBtnStyle: React.CSSProperties = {
  background: 'none',
  border: '1px solid var(--border-bright)',
  borderRadius: '2px',
  color: 'var(--green-dim)',
  fontFamily: 'var(--font-mono)',
  fontSize: '9px',
  letterSpacing: '0.12em',
  padding: '3px 10px',
  cursor: 'pointer',
};

const StatusBar: React.FC<StatusBarProps> = ({ deviceId, deviceStatus, wsConnected }) => {
  const navigate    = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const latest      = useTelemetryStore((s) => s.latest);
  const sysState    = (latest?.sys_state    ?? 0) as SysState;
  const flightState = latest?.flight_state  ?? '---';

  const isOffline = deviceStatus === 'OFFLINE';
  const isSignalLost = !wsConnected;

  const dotClass = isOffline
    ? 'pulse-dot danger'
    : isSignalLost
    ? 'pulse-dot warn'
    : sysState === 2
    ? 'pulse-dot danger'
    : sysState === 1
    ? 'pulse-dot warn'
    : 'pulse-dot';

  const borderColor = isOffline
    ? 'var(--red)'
    : isSignalLost
    ? 'var(--amber)'
    : 'var(--border-bright)';

  return (
    <>
    {showLogout && <LogoutModal onCancel={() => setShowLogout(false)} />}
    <header
      style={{
        background: isOffline ? '#1a0002' : 'var(--bg3)',
        borderBottom: `1px solid ${borderColor}`,
        height: '42px',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: '16px',
        flexShrink: 0,
        transition: 'background 0.3s ease, border-color 0.3s ease',
      }}
    >
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '12px',
          fontWeight: 700,
          letterSpacing: '0.2em',
          color: 'var(--green)',
          whiteSpace: 'nowrap',
        }}
      >
        UAV TACTICAL MONITOR
      </h1>

      <span
        style={{
          fontSize: '9px',
          letterSpacing: '0.15em',
          color: 'var(--green-dim)',
          opacity: 0.7,
          whiteSpace: 'nowrap',
        }}
      >
        MFD-01 / KF-SERIES
      </span>

      <button
        style={navBtnStyle}
        onClick={() => navigate('/')}
        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--green)'; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--green-dim)'; }}
      >
        ← DEVICES
      </button>

      <button
        style={navBtnStyle}
        onClick={() => navigate(`/sessions/${deviceId}`)}
        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--green)'; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--green-dim)'; }}
      >
        SESSIONS →
      </button>

      <button
        onClick={() => setShowLogout(true)}
        style={{
          background: 'none',
          border: '1px solid rgba(255,45,45,0.35)',
          borderRadius: 2,
          color: 'var(--red)',
          fontFamily: 'var(--font-mono)',
          fontSize: 9,
          letterSpacing: '0.12em',
          padding: '3px 10px',
          cursor: 'pointer',
          opacity: 0.6,
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.opacity = '1';
          (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--red)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.opacity = '0.6';
          (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,45,45,0.35)';
        }}
      >
        LOGOUT
      </button>

      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '10px',
          letterSpacing: '0.15em',
          color: 'var(--green)',
        }}
      >
        {deviceId}
      </span>

      <div
        style={{
          marginLeft: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '10px',
          letterSpacing: '0.1em',
        }}
      >
        <div className={dotClass} />
        <span
          style={{
            color: isOffline ? 'var(--red)' : isSignalLost ? 'var(--amber)' : 'var(--green)',
            fontWeight: isOffline || isSignalLost ? 700 : 400,
          }}
        >
          {isOffline ? 'DEVICE OFFLINE' : isSignalLost ? 'SIGNAL LOST' : 'LINK ACTIVE'}
        </span>

        <span style={{ color: 'var(--border-bright)' }}>|</span>

        <span style={{ color: 'var(--green-dim)' }}>
          FLIGHT: <span style={{ color: 'var(--green)', fontWeight: 700 }}>{flightState}</span>
        </span>

        <span style={{ color: 'var(--border-bright)' }}>|</span>

        <span style={{ color: 'var(--green-dim)' }}>
          SYS:{' '}
          <span style={{ color: SYS_STATE_COLOR[sysState], fontWeight: 700 }}>
            {SYS_STATE_LABEL[sysState]}
          </span>
        </span>

        <span style={{ color: 'var(--border-bright)' }}>|</span>

        <span style={{ color: 'var(--green-dim)', opacity: 0.6 }}>
          {deviceStatus}
        </span>
      </div>
    </header>
    </>
  );
};

export default React.memo(StatusBar);
