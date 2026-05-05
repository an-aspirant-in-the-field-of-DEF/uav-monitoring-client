import React from 'react';
import {
  ComposedChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { useThrottledBuffer } from '../../hooks/useThrottledBuffer';

interface FlightChartProps {
  compact?: boolean;
}

const FlightChart: React.FC<FlightChartProps> = ({ compact }) => {
  const throttled = useThrottledBuffer(500);
  const window    = compact
    ? throttled.slice(-600).filter((_, i) => i % 5 === 0)
    : throttled;

  const data = window.map((t) => ({
    time:  new Date(t.received_at).toLocaleTimeString(),
    alt:   t.alt,
    speed: t.speed,
  }));

  if (compact) {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 8, letterSpacing: '0.18em', color: 'var(--green-dim)', opacity: 0.55, marginBottom: 2, flexShrink: 0 }}>
          FLIGHT DATA <span style={{ color: 'var(--green-dark)', fontSize: 7 }}>— 30s</span>
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 2, right: 8, bottom: 2, left: -20 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="var(--green-dark)" />
              <XAxis dataKey="time" tick={{ fill: '#00801A', fontSize: 7, fontFamily: 'var(--font-mono)' }} interval="preserveStartEnd" tickLine={false} height={14} />
              <YAxis yAxisId="left"  tick={{ fill: '#00FF41', fontSize: 8, fontFamily: 'var(--font-mono)' }} unit="m"  width={36} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#00E5FF', fontSize: 8, fontFamily: 'var(--font-mono)' }} unit="k" width={28} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border-bright)', color: 'var(--green)', fontFamily: 'var(--font-mono)', fontSize: 9 }} />
              <Line yAxisId="left"  type="monotone" dataKey="alt"   stroke="#00FF41" dot={false} isAnimationActive={false} strokeWidth={1.2} name="alt (m)" />
              <Line yAxisId="right" type="monotone" dataKey="speed" stroke="#00E5FF" dot={false} isAnimationActive={false} strokeWidth={1.2} name="spd" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ fontSize: 9, letterSpacing: '0.2em', color: 'var(--green-dim)', opacity: 0.6, marginBottom: 8 }}>
        FLIGHT DATA — alt (m) / speed (km/h)
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <ComposedChart data={data} margin={{ top: 4, right: 40, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="2 4" stroke="var(--green-dark)" />
          <XAxis dataKey="time" tick={{ fill: '#00801A', fontSize: 9, fontFamily: 'var(--font-mono)' }} interval="preserveStartEnd" />
          <YAxis yAxisId="left"  tick={{ fill: '#00FF41', fontSize: 9, fontFamily: 'var(--font-mono)' }} unit="m" />
          <YAxis yAxisId="right" orientation="right" tick={{ fill: '#00E5FF', fontSize: 9, fontFamily: 'var(--font-mono)' }} unit="km/h" />
          <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border-bright)', color: 'var(--green)', fontFamily: 'var(--font-mono)', fontSize: 10 }} />
          <Legend wrapperStyle={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--green-dim)' }} />
          <Line yAxisId="left"  type="monotone" dataKey="alt"   stroke="#00FF41" dot={false} isAnimationActive={false} strokeWidth={1.2} name="alt (m)" />
          <Line yAxisId="right" type="monotone" dataKey="speed" stroke="#00E5FF" dot={false} isAnimationActive={false} strokeWidth={1.2} name="speed (km/h)" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default React.memo(FlightChart);
