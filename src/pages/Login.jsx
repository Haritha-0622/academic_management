import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isMockMode } from '../utils/api';
import { Mail, Lock, ShieldAlert, KeyRound } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const mockActive = isMockMode();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (role) => {
    if (role === 'super') {
      setEmail('superadmin@academic.com');
      setPassword('Superadmin123!');
    } else if (role === 'admin') {
      setEmail('admin@academic.com');
      setPassword('Admin123!');
    } else if (role === 'user') {
      setEmail('user@academic.com');
      setPassword('User123!');
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card card">
        <div className="login-header">
          <div className="login-logo">A</div>
          <h2>Academic Portal</h2>
          <p className="text-muted">Enter credentials to access the secure workspace</p>
        </div>

        {errorMsg && (
          <div className="login-error-alert">
            <ShieldAlert size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label">
              <Mail size={14} />
              <span>Email Address</span>
            </label>
            <input
              type="email"
              className="form-control"
              placeholder="e.g. name@academic.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <Lock size={14} />
              <span>Password</span>
            </label>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-full mt-4" disabled={loading}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {mockActive && (
          <div className="quick-login-section">
            <div className="quick-login-title">
              <KeyRound size={12} className="text-primary" />
              <span>Developer Quick Login (Mock Mode)</span>
            </div>
            <div className="quick-login-buttons">
              <button 
                onClick={() => handleQuickLogin('super')} 
                className="btn btn-secondary quick-btn"
                disabled={loading}
              >
                Super Admin
              </button>
              <button 
                onClick={() => handleQuickLogin('admin')} 
                className="btn btn-secondary quick-btn"
                disabled={loading}
              >
                Admin
              </button>
              <button 
                onClick={() => handleQuickLogin('user')} 
                className="btn btn-secondary quick-btn"
                disabled={loading}
              >
                User
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .login-wrapper {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, hsl(210, 80%, 94%) 0%, hsl(215, 60%, 98%) 100%);
          padding: 20px;
        }

        .login-card {
          width: 100%;
          max-width: 440px;
          padding: 40px;
          text-align: center;
          border-radius: var(--radius-lg);
          background-color: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(10px);
          box-shadow: 0 20px 40px rgba(15, 23, 42, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.5);
        }

        .login-logo {
          width: 50px;
          height: 50px;
          background-color: var(--primary);
          color: white;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.6rem;
          margin: 0 auto 16px;
          box-shadow: 0 6px 16px hsla(215, 95%, 55%, 0.3);
        }

        .login-header h2 {
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-main);
          margin-bottom: 6px;
        }

        .login-header p {
          font-size: 0.85rem;
          margin-bottom: 24px;
        }

        .login-error-alert {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          background-color: var(--error-light);
          color: var(--error);
          border-radius: var(--radius-md);
          margin-bottom: 24px;
          font-size: 0.85rem;
          text-align: left;
          border: 1px solid hsla(350, 80%, 55%, 0.1);
        }

        .login-form {
          display: flex;
          flex-direction: column;
        }

        .quick-login-section {
          margin-top: 32px;
          padding-top: 24px;
          border-top: 1px solid var(--border-color);
        }

        .quick-login-title {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 12px;
        }

        .quick-login-buttons {
          display: flex;
          gap: 8px;
          justify-content: center;
        }

        .quick-btn {
          font-size: 0.8rem;
          padding: 8px 12px;
          border-radius: var(--radius-sm);
        }
      `}</style>
    </div>
  );
};

export default Login;
