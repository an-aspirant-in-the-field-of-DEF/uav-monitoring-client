import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ReferenceLine, ResponsiveContainer,
} from 'recharts';
import { useThrottledBuffer } from '../../hooks/useThrottledBuffer';
import type { TelemetryMessage } from '../../types/telemetry';

interface AttitudeChartProps {
  buffer?: TelemetryMessage[];
  compact?: boolean;
}

const AttitudeChart: React.FC<AttitudeChartProps> = ({ buffer: bufferProp, compact }) => {
  // 모니터링 페이지: 500ms 타이머 갱신 (20fps 스토어 구독 없음)
  // 세션 이력 페이지: bufferProp 직접 사용
  const throttled = useThrottledBuffer(500);
  const source    = bufferProp ?? throttled;

  // compact: 30s 윈도우, 5개 중 1개 샘플링 → ~120pts (SVG 노드 5x 감소)
  const window = compact
    ? source.slice(-600).filter((_, i) => i % 5 === 0)
    : source;

  const data = window.map((t) => ({
    time:  new Date(t.received_at).toLocaleTimeString(),
    roll:  t.roll,
    pitch: t.pitch,
    yaw:   t.yaw,
  }));

  if (compact) {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 8, letterSpacing: '0.18em', color: 'var(--green-dim)', opacity: 0.55, marginBottom: 2, flexShrink: 0 }}>
          ATTITUDE (deg) <span style={{ color: 'var(--green-dark)', fontSize: 7 }}>— 30s</span>
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 2, right: 8, bottom: 2, left: -20 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="var(--green-dark)" />
              <XAxis dataKey="time" tick={{ fill: '#00801A', fontSize: 7, fontFamily: 'var(--font-mono)' }} interval="preserveStartEnd" tickLine={false} height={14} />
              <YAxis tick={{ fill: '#00801A', fontSize: 8, fontFamily: 'var(--font-mono)' }} unit="°" width={36} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border-bright)', color: 'var(--green)', fontFamily: 'var(--font-mono)', fontSize: 9 }} />
              {[-60, -30, 30, 60].map((v) => (
                <ReferenceLine key={v} y={v} stroke={Math.abs(v) >= 60 ? '#FF2D2D' : '#FFB300'} strokeDasharray="4 3" strokeOpacity={0.4} strokeWidth={0.8} />
              ))}
              <Line type="monotone" dataKey="roll"  stroke="#00E5FF" dot={false} isAnimationActive={false} strokeWidth={1.2} name="roll" />
              <Line type="monotone" dataKey="pitch" stroke="#FFB300" dot={false} isAnimationActive={false} strokeWidth={1.2} name="pitch" />
              <Line type="monotone" dataKey="yaw"   stroke="#00FF41" dot={false} isAnimationActive={false} strokeWidth={1.2} name="yaw" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ fontSize: 9, letterSpacing: '0.2em', color: 'var(--green-dim)', opacity: 0.6, marginBottom: 8 }}>
        ATTITUDE — roll / pitch / yaw (deg)
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={data} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="2 4" stroke="var(--green-dark)" />
          <XAxis dataKey="time" tick={{ fill: '#00801A', fontSize: 9, fontFamily: 'var(--font-mono)' }} interval="preserveStartEnd" />
          <YAxis tick={{ fill: '#00801A', fontSize: 9, fontFamily: 'var(--font-mono)' }} unit="°" />
          <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border-bright)', color: 'var(--green)', fontFamily: 'var(--font-mono)', fontSize: 10 }} />
          <Legend wrapperStyle={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--green-dim)' }} />
          {[-60, -30, 30, 60].map((v) => (
            <ReferenceLine key={v} y={v} stroke={Math.abs(v) >= 60 ? '#FF2D2D' : '#FFB300'} strokeDasharray="4 3" strokeOpacity={0.45} strokeWidth={0.8} />
          ))}
          <Line type="monotone" dataKey="roll"  stroke="#00E5FF" dot={false} isAnimationActive={false} strokeWidth={1.2} />
          <Line type="monotone" dataKey="pitch" stroke="#FFB300" dot={false} isAnimationActive={false} strokeWidth={1.2} />
          <Line type="monotone" dataKey="yaw"   stroke="#00FF41" dot={false} isAnimationActive={false} strokeWidth={1.2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default React.memo(AttitudeChart);
