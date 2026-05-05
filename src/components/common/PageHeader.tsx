import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LogoutModal from './LogoutModal';

interface PageHeaderProps {
  title: string;
  showBack?: boolean;
  rightContent?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, showBack, rightContent }) => {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);

  return (
    <>
    {showLogout && <LogoutModal onCancel={() => setShowLogout(false)} />}
    <header
      style={{
        background: 'var(--bg3)',
        borderBottom: '1px solid var(--border-bright)',
        height: 42,
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        gap: 16,
        flexShrink: 0,
      }}
    >
      {showBack && (
        <button
          onClick={() => navigate('/')}
          style={{
            background: 'none',
            border: '1px solid var(--border-bright)',
            borderRadius: 2,
            color: 'var(--green-dim)',
            fontFamily: 'var(--font-mono)',
            fontSize: 9,
            letterSpacing: '0.12em',
            padding: '3px 10px',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--green)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--green-dim)'; }}
        >
          ← DEVICES
        </button>
      )}
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: '0.2em',
          color: 'var(--green)',
          margin: 0,
          flex: 1,
        }}
      >
        {title}
      </h1>
      {rightContent}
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
    </header>
    </>
  );
};

export default React.memo(PageHeader);
