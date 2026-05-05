import React from 'react';
import type { DeviceStatus } from '../../types/telemetry';

interface StatusBadgeProps {
  status: DeviceStatus;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const isOnline = status === 'ONLINE';
  return (
    <span
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 9,
        letterSpacing: '0.15em',
        padding: '3px 8px',
        borderRadius: 2,
        border: `1px solid ${isOnline ? 'var(--green)' : 'var(--green-dark)'}`,
        color: isOnline ? 'var(--green)' : 'var(--green-dim)',
        opacity: isOnline ? 1 : 0.5,
        display: 'inline-block',
        fontWeight: isOnline ? 700 : 400,
      }}
    >
      {status}
    </span>
  );
};

export default React.memo(StatusBadge);
