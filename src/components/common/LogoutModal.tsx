import React from 'react';
import { logout } from '../../api/authApi';

interface LogoutModalProps {
  onCancel: () => void;
}

const LogoutModal: React.FC<LogoutModalProps> = ({ onCancel }) => (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      zIndex: 9000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(1,10,2,0.85)',
      backdropFilter: 'blur(2px)',
    }}
    onClick={onCancel}
  >
    <div
      style={{
        background: 'var(--bg3)',
        border: '1px solid var(--red)',
        borderRadius: 2,
        padding: '32px 36px',
        width: 320,
        fontFamily: 'var(--font-mono)',
        boxShadow: '0 0 32px rgba(255,45,45,0.15)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* title */}
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: '0.2em',
          color: 'var(--red)',
          marginBottom: 8,
        }}
      >
        ■ CONFIRM LOGOUT
      </div>

      {/* divider */}
      <div style={{ height: 1, background: 'rgba(255,45,45,0.25)', marginBottom: 16 }} />

      {/* body */}
      <div
        style={{
          fontSize: 10,
          letterSpacing: '0.1em',
          color: 'var(--green-dim)',
          lineHeight: 1.7,
          marginBottom: 24,
          opacity: 0.8,
        }}
      >
        현재 세션에서 로그아웃합니다.<br />
        진행 중인 모니터링이 종료됩니다.
      </div>

      {/* actions */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button
          onClick={onCancel}
          style={{
            background: 'none',
            border: '1px solid var(--border-bright)',
            borderRadius: 2,
            color: 'var(--green-dim)',
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            letterSpacing: '0.12em',
            padding: '6px 16px',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--green)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--green-dim)'; }}
        >
          CANCEL
        </button>
        <button
          onClick={logout}
          style={{
            background: 'rgba(255,45,45,0.1)',
            border: '1px solid var(--red)',
            borderRadius: 2,
            color: 'var(--red)',
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.12em',
            padding: '6px 16px',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,45,45,0.2)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,45,45,0.1)'; }}
        >
          LOGOUT
        </button>
      </div>
    </div>
  </div>
);

export default LogoutModal;
