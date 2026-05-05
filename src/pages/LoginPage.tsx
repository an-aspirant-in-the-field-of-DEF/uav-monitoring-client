import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/authApi';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const token = await login(username, password);
      localStorage.setItem('jwt_token', token);
      navigate('/');
    } catch {
      setError('AUTH FAILED — CHECK CREDENTIALS');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'var(--bg)',
    border: '1px solid var(--border-bright)',
    borderRadius: 2,
    color: 'var(--green)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.9rem',
    letterSpacing: '0.05em',
    padding: '10px 12px',
    outline: 'none',
    boxSizing: 'border-box',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          background: 'var(--bg3)',
          border: '1px solid var(--border-bright)',
          borderRadius: 2,
          padding: '40px',
          width: '360px',
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '0.85rem',
            fontWeight: 700,
            letterSpacing: '0.2em',
            color: 'var(--green)',
            marginBottom: 8,
            textAlign: 'center',
          }}
        >
          UAV MONITORING
        </div>
        <div
          style={{
            fontSize: 9,
            letterSpacing: '0.15em',
            color: 'var(--green-dim)',
            opacity: 0.6,
            textAlign: 'center',
            marginBottom: 32,
          }}
        >
          TACTICAL GROUND CONTROL / MFD-01
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div
              style={{
                fontSize: 9,
                letterSpacing: '0.18em',
                color: 'var(--green-dim)',
                opacity: 0.6,
                marginBottom: 6,
              }}
            >
              USERNAME
            </div>
            <input
              style={inputStyle}
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>

          <div>
            <div
              style={{
                fontSize: 9,
                letterSpacing: '0.18em',
                color: 'var(--green-dim)',
                opacity: 0.6,
                marginBottom: 6,
              }}
            >
              PASSWORD
            </div>
            <input
              style={inputStyle}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div
              style={{
                color: 'var(--red)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                letterSpacing: '0.1em',
              }}
            >
              ⚠ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              background: loading ? 'var(--bg)' : 'none',
              color: loading ? 'var(--green-mid)' : 'var(--green)',
              border: `1px solid ${loading ? 'var(--green-dark)' : 'var(--green)'}`,
              borderRadius: 2,
              padding: '10px',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              fontSize: '0.8rem',
              letterSpacing: '0.15em',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: 8,
              transition: 'all 0.2s',
            }}
          >
            {loading ? 'AUTHENTICATING...' : '▶ LOGIN'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
