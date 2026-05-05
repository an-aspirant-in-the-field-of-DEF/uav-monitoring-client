import React from 'react';
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { TelemetryMessage, FaultEvent, SysState } from '../../types/telemetry';
import AttitudeChart from '../monitor/AttitudeChart';

interface SessionChartProps {
  telemetry: TelemetryMessage[];
  faults: FaultEvent[];
}

const SYS_STATE_COLOR: Record<SysState, string> = {
  0: 'var(--green)',
  1: 'var(--amber)',
  2: 'var(--red)',
};

const SYS_STATE_HEX: Record<SysState, string> = {
  0: '#00FF41',
  1: '#FFB300',
  2: '#FF2D2D',
};

const SessionChart: React.FC<SessionChartProps> = ({ telemetry, faults }) => {
  const flightData = telemetry.map((t) => ({
    time: new Date(t.received_at).toLocaleTimeString(),
    alt: t.alt,
    speed: t.speed,
  }));

  const faultTimes = faults.map((f) => ({
    time: new Date(f.occurred_at).toLocaleTimeString(),
    state: f.curr_sys_state,
  }));

  const chartSection = (title: string, children: React.ReactNode) => (
    <div style={{ marginBottom: 1 }}>
      <div
        style={{
          fontSize: 9,
          letterSpacing: '0.2em',
          color: 'var(--green-dim)',
          opacity: 0.6,
          marginBottom: 8,
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {chartSection('ATTITUDE — roll / pitch / yaw (deg)', <AttitudeChart buffer={telemetry} />)}

      {chartSection(
        'FLIGHT DATA — alt (m) / speed (km/h)',
        <ResponsiveContainer width="100%" height={180}>
          <ComposedChart data={flightData} margin={{ top: 4, right: 40, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="2 4" stroke="var(--green-dark)" />
            <XAxis
              dataKey="time"
              tick={{ fill: '#00801A', fontSize: 9, fontFamily: 'var(--font-mono)' }}
              interval="preserveStartEnd"
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: '#00FF41', fontSize: 9, fontFamily: 'var(--font-mono)' }}
              unit="m"
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fill: '#00E5FF', fontSize: 9, fontFamily: 'var(--font-mono)' }}
              unit="km/h"
            />
            <Tooltip
              contentStyle={{
                background: 'var(--bg3)',
                border: '1px solid var(--border-bright)',
                color: 'var(--green)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
              }}
            />
            <Legend
              wrapperStyle={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--green-dim)' }}
            />
            {faultTimes.map((ft, idx) => (
              <ReferenceLine
                key={idx}
                x={ft.time}
                yAxisId="left"
                stroke={SYS_STATE_HEX[ft.state]}
                strokeDasharray="4 2"
                label={{ value: `F${idx + 1}`, fill: SYS_STATE_HEX[ft.state], fontSize: 9 }}
              />
            ))}
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="alt"
              stroke="#00FF41"
              dot={false}
              isAnimationActive={false}
              strokeWidth={1.2}
              name="alt (m)"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="speed"
              stroke="#00E5FF"
              dot={false}
              isAnimationActive={false}
              strokeWidth={1.2}
              name="speed (km/h)"
            />
          </ComposedChart>
        </ResponsiveContainer>,
      )}

      {faults.length > 0 &&
        chartSection(
          'FAULT EVENTS',
          <div
            style={{
              maxHeight: 200,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
            }}
          >
            {faults.map((fault) => (
              <div
                key={fault.id}
                style={{
                  display: 'flex',
                  gap: 10,
                  padding: '4px 0',
                  borderBottom: '1px solid var(--green-dark)',
                  fontSize: 9,
                  letterSpacing: '0.05em',
                }}
              >
                <span style={{ color: 'var(--green-dim)', opacity: 0.5, whiteSpace: 'nowrap' }}>
                  {new Date(fault.occurred_at).toLocaleString()}
                </span>
                <span
                  style={{
                    color: SYS_STATE_COLOR[fault.curr_sys_state],
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {fault.prev_sys_state} → {fault.curr_sys_state}
                </span>
                <span style={{ color: 'var(--green-dim)' }}>
                  R:{fault.roll.toFixed(1)}° P:{fault.pitch.toFixed(1)}°
                </span>
                {fault.recovery_ms !== null && (
                  <span style={{ color: 'var(--green)' }}>recovery: {fault.recovery_ms}ms</span>
                )}
              </div>
            ))}
          </div>,
        )}
    </div>
  );
};

export default React.memo(SessionChart);
