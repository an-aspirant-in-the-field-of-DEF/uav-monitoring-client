import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ReferenceLine, ResponsiveContainer,
} from 'recharts';
import { useThrottledBuffer } from '../../hooks/useThrottledBuffer';

interface TimingChartProps {
  compact?: boolean;
}

const TimingChart: React.FC<TimingChartProps> = ({ compact }) => {
  const throttled = useThrottledBuffer(500);
  const window    = compact
    ? throttled.slice(-600).filter((_, i) => i % 5 === 0)
    : throttled;

  const data = window.map((t) => ({
    time:  new Date(t.received_at).toLocaleTimeString(),
    se_ms: t.se_ms,
    ce_ms: t.ce_ms,
  }));

  if (compact) {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 8, letterSpacing: '0.18em', color: 'var(--green-dim)', opacity: 0.55, marginBottom: 2, flexShrink: 0 }}>
          TIMING (ms) <span style={{ color: 'var(--green-dark)', fontSize: 7 }}>— 30s</span>
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 2, right: 8, bottom: 2, left: -20 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="var(--green-dark)" />
              <XAxis dataKey="time" tick={{ fill: '#00801A', fontSize: 7, fontFamily: 'var(--font-mono)' }} interval="preserveStartEnd" tickLine={false} height={14} />
              <YAxis tick={{ fill: '#00801A', fontSize: 8, fontFamily: 'var(--font-mono)' }} unit="ms" width={36} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border-bright)', color: 'var(--green)', fontFamily: 'var(--font-mono)', fontSize: 9 }} />
              <ReferenceLine y={20} stroke="#FFB300" strokeDasharray="4 3" strokeOpacity={0.5} strokeWidth={0.9} />
              <ReferenceLine y={50} stroke="#FF2D2D" strokeDasharray="4 3" strokeOpacity={0.5} strokeWidth={0.9} />
              <Line type="monotone" dataKey="se_ms" stroke="#00E5FF" dot={false} isAnimationActive={false} strokeWidth={1.2} name="se" />
              <Line type="monotone" dataKey="ce_ms" stroke="#FFB300" dot={false} isAnimationActive={false} strokeWidth={1.2} name="ce" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ fontSize: 9, letterSpacing: '0.2em', color: 'var(--green-dim)', opacity: 0.6, marginBottom: 8 }}>
        TIMING — se_ms / ce_ms
      </div>
      <ResponsiveContainer width="100%" height={120}>
        <LineChart data={data} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="2 4" stroke="var(--green-dark)" />
          <XAxis dataKey="time" tick={{ fill: '#00801A', fontSize: 9, fontFamily: 'var(--font-mono)' }} interval="preserveStartEnd" />
          <YAxis tick={{ fill: '#00801A', fontSize: 9, fontFamily: 'var(--font-mono)' }} unit="ms" />
          <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border-bright)', color: 'var(--green)', fontFamily: 'var(--font-mono)', fontSize: 10 }} />
          <Legend wrapperStyle={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--green-dim)' }} />
          <ReferenceLine y={20} stroke="#FFB300" strokeDasharray="4 3" strokeOpacity={0.55} strokeWidth={0.9}
            label={{ value: '20ms', fill: '#FFB300', fontSize: 8, fontFamily: 'Share Tech Mono' }} />
          <ReferenceLine y={50} stroke="#FF2D2D" strokeDasharray="4 3" strokeOpacity={0.55} strokeWidth={0.9}
            label={{ value: '50ms', fill: '#FF2D2D', fontSize: 8, fontFamily: 'Share Tech Mono' }} />
          <Line type="monotone" dataKey="se_ms" stroke="#00E5FF" dot={false} isAnimationActive={false} strokeWidth={1.2} />
          <Line type="monotone" dataKey="ce_ms" stroke="#FFB300" dot={false} isAnimationActive={false} strokeWidth={1.2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default React.memo(TimingChart);
