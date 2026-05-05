import React from 'react';
import { useTelemetryStore } from '../../store/telemetryStore';

const DataCell: React.FC<{
  label: string;
  value: string;
  unit: string;
  barPct: number;
  barColor?: string;
  valueColor?: string;
}> = ({ label, value, unit, barPct, barColor, valueColor }) => (
  <div style={{ background: 'var(--bg2)', padding: '8px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
    <div style={{ fontSize: 9, letterSpacing: '0.2em', color: 'var(--green-dim)', opacity: 0.85 }}>{label}</div>
    <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: valueColor ?? 'var(--green)', lineHeight: 1, letterSpacing: '0.04em' }}>
      {value}
    </div>
    <div style={{ fontSize: 9, color: 'var(--green-dim)', opacity: 0.9, letterSpacing: '0.12em' }}>{unit}</div>
    <div style={{ height: 3, background: 'var(--green-dark)', borderRadius: 1, marginTop: 5, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${Math.min(barPct, 100)}%`, background: barColor ?? 'var(--green)', borderRadius: 1, transition: 'width 0.3s ease' }} />
    </div>
  </div>
);

interface TelemetryDataBarProps {
  isSignalLost: boolean;
  isOffline: boolean;
}

// 스토어 직접 구독 — MonitorPage 리렌더와 무관하게 독립 업데이트
const TelemetryDataBar: React.FC<TelemetryDataBarProps> = ({ isSignalLost, isOffline }) => {
  const latest = useTelemetryStore((s) => s.latest);

  const dim = isSignalLost || isOffline;

  const roll    = latest?.roll    ?? 0;
  const pitch   = latest?.pitch   ?? 0;
  const alt     = latest?.alt     ?? 0;
  const speed   = latest?.speed   ?? 0;
  const seMs    = latest?.se_ms   ?? 0;
  const ceMs    = latest?.ce_ms   ?? 0;
  const heading = latest?.heading ?? 0;

  const ra = Math.abs(roll);
  const pa = Math.abs(pitch);
  const rollColor  = ra > 55 ? 'var(--red)' : ra > 40 ? 'var(--amber)' : 'var(--green)';
  const pitchColor = pa > 55 ? 'var(--red)' : pa > 40 ? 'var(--amber)' : 'var(--green)';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, background: 'var(--border)', opacity: dim ? 0.4 : 1, transition: 'opacity 0.4s ease' }}>
      <DataCell label="ROLL"  value={dim ? '--.-' : roll.toFixed(1)}  unit="deg"       barPct={dim ? 0 : (ra / 60) * 100}    valueColor={dim ? 'var(--green-mid)' : rollColor}  barColor={dim ? 'var(--green-dark)' : rollColor} />
      <DataCell label="PITCH" value={dim ? '--.-' : pitch.toFixed(1)} unit="deg"       barPct={dim ? 0 : (pa / 60) * 100}    valueColor={dim ? 'var(--green-mid)' : pitchColor} barColor={dim ? 'var(--green-dark)' : pitchColor} />
      <DataCell label="ALT"   value={dim ? '----' : String(Math.round(alt))}   unit="m MSL"     barPct={dim ? 0 : (alt / 3000) * 100}  valueColor={dim ? 'var(--green-mid)' : undefined} />
      <DataCell label="SPEED" value={dim ? '----' : String(Math.round(speed))} unit="km/h"      barPct={dim ? 0 : (speed / 350) * 100} valueColor={dim ? 'var(--green-mid)' : undefined} />
      <DataCell label="SE_MS" value={dim ? '--'   : String(seMs)}    unit="sensor task" barPct={dim ? 0 : (seMs / 20) * 100}  barColor={dim ? 'var(--green-dark)' : 'var(--cyan)'} valueColor={dim ? 'var(--green-mid)' : undefined} />
      <DataCell label="CE_MS" value={dim ? '--'   : String(ceMs)}    unit="ctrl task"   barPct={dim ? 0 : (ceMs / 20) * 100}  barColor={dim ? 'var(--green-dark)' : 'var(--cyan)'} valueColor={dim ? 'var(--green-mid)' : undefined} />
      <DataCell label="HDG"   value={dim ? '---'  : Math.round(heading).toString().padStart(3, '0')} unit="deg true" barPct={dim ? 0 : (heading / 360) * 100} barColor={dim ? 'var(--green-dark)' : 'var(--green-dim)'} valueColor={dim ? 'var(--green-mid)' : 'var(--green)'} />
    </div>
  );
};

export default React.memo(TelemetryDataBar);
