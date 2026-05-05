import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSessions, getSessionTelemetry } from '../api/sessionApi';
import { getDeviceStatus } from '../api/deviceApi';
import { useTelemetryStore } from '../store/telemetryStore';
import { useWebSocket } from '../hooks/useWebSocket';
import StatusBar from '../components/monitor/StatusBar';
import DroneView3D from '../components/monitor/DroneView3D';
import ArtificialHorizon from '../components/monitor/ArtificialHorizon';
import HeadingTape from '../components/monitor/HeadingTape';
import FlightMap from '../components/monitor/FlightMap';
import AttitudeChart from '../components/monitor/AttitudeChart';
import FlightChart from '../components/monitor/FlightChart';
import FaultLog from '../components/monitor/FaultLog';
import TimingChart from '../components/monitor/TimingChart';
import TelemetryDataBar from '../components/monitor/TelemetryDataBar';
import type { TelemetryMessage } from '../types/telemetry';

// ── StateBox — 스토어 직접 구독, MonitorPage 리렌더와 독립 ──
const StateBox: React.FC<{ isSignalLost: boolean; isOffline: boolean }> = React.memo(
  ({ isSignalLost, isOffline }) => {
    const latest    = useTelemetryStore((s) => s.latest);
    const flightState = latest?.flight_state ?? 'GROUND';
    const sysState    = latest?.sys_state    ?? 0;

    const sysColors = ['var(--green)', 'var(--amber)', 'var(--red)'];
    const sysLabels = ['NORMAL', 'DEGRADED', 'SAFE'];
    const fsIsEmergency = flightState === 'EMERGENCY';

    return (
      <div
        style={{
          background: isOffline ? '#1a0002' : isSignalLost ? '#0a0a02' : 'var(--bg3)',
          borderTop: `1px solid ${isOffline ? 'var(--red)' : isSignalLost ? 'var(--amber)' : 'var(--border-bright)'}`,
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          transition: 'background 0.3s ease, border-color 0.3s ease',
        }}
      >
        {(isOffline || isSignalLost) ? (
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', padding: '4px 10px', border: `1px solid ${isOffline ? 'var(--red)' : 'var(--amber)'}`, borderRadius: 2, color: isOffline ? 'var(--red)' : 'var(--amber)', animation: 'pulse-warn 0.6s ease-in-out infinite' }}>
            {isOffline ? '■ OFFLINE' : '▼ SIGNAL LOST'}
          </div>
        ) : (
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', padding: '4px 10px', border: `1px solid ${fsIsEmergency ? 'var(--red)' : 'var(--green)'}`, borderRadius: 2, color: fsIsEmergency ? 'var(--red)' : 'var(--green)', animation: fsIsEmergency ? 'pulse-warn 0.4s ease-in-out infinite' : 'none' }}>
            {flightState}
          </div>
        )}

        {!isOffline && !isSignalLost && (
          <div style={{ fontSize: 9, letterSpacing: '0.15em', padding: '3px 8px', borderRadius: 2, border: `1px solid ${sysColors[sysState] ?? 'var(--green)'}`, color: sysColors[sysState] ?? 'var(--green)' }}>
            {sysLabels[sysState] ?? 'UNKNOWN'}
          </div>
        )}

        <div style={{ marginLeft: 'auto', fontSize: 9, color: isOffline ? 'var(--red)' : isSignalLost ? 'var(--amber)' : 'var(--green-dim)', opacity: isOffline || isSignalLost ? 0.8 : 0.5, letterSpacing: '0.1em' }}>
          {isOffline ? 'DEVICE OFFLINE' : isSignalLost ? 'NO SIGNAL' : `SES:${latest?.session_id ?? '--'}`}
        </div>
      </div>
    );
  }
);

// ────────────────────────────────────────────
// MonitorPage — deviceStatus / wsConnected 만 구독
// latest / telemetryBuffer 구독 제거 → 50ms 리렌더 없음
// ────────────────────────────────────────────
const MonitorPage: React.FC = () => {
  const { deviceId } = useParams<{ deviceId: string }>();
  const navigate     = useNavigate();
  const initRef      = useRef(false);
  const hasBeenConnected = useRef(false);
  const [initializing, setInitializing] = useState(true);

  // 상태/연결 정보만 구독 (거의 변경 없음)
  const deviceStatus = useTelemetryStore((s) => s.deviceStatus);
  const wsConnected  = useTelemetryStore((s) => s.wsConnected);

  useWebSocket(deviceId ?? '');

  useEffect(() => {
    if (!deviceId || initRef.current) return;
    initRef.current = true;

    const initialize = async () => {
      try {
        useTelemetryStore.getState().reset();
        const { status } = await getDeviceStatus(deviceId!);
        if (status === 'OFFLINE') {
          navigate(`/sessions/${deviceId}`, { replace: true });
          return;
        }
        useTelemetryStore.getState().setDeviceStatus('ONLINE');

        const sessions    = await getSessions();
        const activeSession = sessions.find((s) => s.end_time === null && s.device_id === deviceId);
        if (!activeSession) return;

        useTelemetryStore.getState().setCurrentSession(activeSession);
        const history = await getSessionTelemetry(activeSession.id);
        history.forEach((msg: TelemetryMessage) => {
          useTelemetryStore.getState().pushTelemetry(msg);
        });
      } catch {
        useTelemetryStore.getState().setDeviceStatus('OFFLINE');
      } finally {
        setInitializing(false);
      }
    };

    initialize();
  }, [deviceId, navigate]);

  useEffect(() => {
    if (wsConnected) {
      hasBeenConnected.current = true;
    } else if (hasBeenConnected.current && deviceStatus === 'OFFLINE' && deviceId) {
      navigate(`/sessions/${deviceId}`);
    }
  }, [wsConnected, deviceStatus, deviceId, navigate]);

  const safeDeviceId  = deviceId ?? '';
  const isOffline     = deviceStatus === 'OFFLINE';
  const isSignalLost  = !wsConnected && !initializing;

  return (
    <div style={{ height: '100vh', overflow: 'hidden', background: 'var(--bg)', display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-mono)', color: 'var(--green)' }}>
      <StatusBar
        deviceId={safeDeviceId}
        deviceStatus={deviceStatus}
        wsConnected={wsConnected}
      />

      {/* CONNECTING OVERLAY */}
      {initializing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(1,10,2,0.92)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 1000, gap: 16 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, letterSpacing: '0.3em', animation: 'pulse 1s ease-in-out infinite' }}>
            ▶ INITIALIZING LINK
          </div>
          <div style={{ fontSize: 11, letterSpacing: '0.15em', color: 'var(--green-dim)', opacity: 0.6 }}>
            {safeDeviceId} — WAITING FOR TELEMETRY STREAM...
          </div>
        </div>
      )}

      {/* MAIN TACTICAL VIEW */}
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '1fr 320px', gap: 1, background: 'var(--border)', overflow: 'hidden' }}>

        {/* LEFT PANEL */}
        <div style={{ background: 'var(--bg)', display: 'grid', gridTemplateRows: '1fr 110px 200px', gap: 1, minHeight: 0, overflow: 'hidden' }}>

          {/* 3D View */}
          <div style={{ position: 'relative', minHeight: 0, opacity: isSignalLost || isOffline ? 0.35 : 1, transition: 'opacity 0.4s ease' }}>
            <DroneView3D />
            {(isSignalLost || isOffline) && (
              <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, background: 'rgba(1,10,2,0.55)', pointerEvents: 'none' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '0.25em', color: isOffline ? 'var(--red)' : 'var(--amber)', animation: 'pulse-warn 0.8s ease-in-out infinite' }}>
                  {isOffline ? '■ LINK OFFLINE' : '▼ SIGNAL LOST'}
                </div>
                <div style={{ fontSize: 9, letterSpacing: '0.15em', color: isOffline ? 'var(--red)' : 'var(--amber)', opacity: 0.6 }}>
                  {isOffline ? 'DEVICE OFFLINE — REDIRECTING...' : 'WAITING FOR TELEMETRY STREAM'}
                </div>
              </div>
            )}
          </div>

          {/* Data Bar */}
          <TelemetryDataBar isSignalLost={isSignalLost} isOffline={isOffline} />

          {/* Charts Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1, background: 'var(--border)', minHeight: 0, overflow: 'hidden' }}>
            <div style={{ background: 'var(--bg)', padding: '8px 10px', minHeight: 0, overflow: 'hidden' }}>
              <AttitudeChart compact />
            </div>
            <div style={{ background: 'var(--bg)', padding: '8px 10px', minHeight: 0, overflow: 'hidden' }}>
              <FlightChart compact />
            </div>
            <div style={{ background: 'var(--bg)', padding: '8px 10px', minHeight: 0, overflow: 'hidden' }}>
              <TimingChart compact />
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={{ background: 'var(--border)', display: 'grid', gridTemplateRows: '130px 44px 1fr 150px auto', gap: 1, overflow: 'hidden', minHeight: 0 }}>
          <div style={{ background: 'var(--bg2)', overflow: 'hidden' }}>
            <ArtificialHorizon />
          </div>
          <HeadingTape />
          <div style={{ background: 'var(--bg2)', overflow: 'hidden', minHeight: 0 }}>
            <FlightMap />
          </div>
          <div style={{ background: 'var(--bg2)', overflow: 'hidden', minHeight: 0 }}>
            <FaultLog />
          </div>
          <StateBox isSignalLost={isSignalLost} isOffline={isOffline} />
        </div>
      </div>
    </div>
  );
};

export default MonitorPage;
