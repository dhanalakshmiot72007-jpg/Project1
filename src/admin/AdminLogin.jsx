import { useState } from 'react';
import { FiLock, FiMail, FiEye, FiEyeOff, FiArrowRight, FiShield } from 'react-icons/fi';
import { adminApi } from '../services/adminApi';

export default function AdminLogin({ onLoginSuccess, onBackToStore }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please provide both administrator email and password.');
      return;
    }

    setLoading(true);
    try {
      const data = await adminApi.login(email.trim(), password);
      if (data.success && data.token) {
        onLoginSuccess(data.admin);
      } else {
        setError(data.message || 'Login failed. Please verify your credentials.');
      }
    } catch (err) {
      setError(err.message || 'Authentication error. Please ensure backend service is operational.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@jea-hautejoaillerie.com');
    setPassword('Admin@JEA2026!Vendome');
    setError('');
  };

  return (
    <div className="jea-login-container">
      <div className="jea-login-card">
        
        {/* Brand Seal */}
        <div className="jea-login-brand">
          <div className="jea-login-logo-seal">
            <FiShield />
          </div>
          <h1 className="jea-login-title">JEA</h1>
          <div className="jea-login-subtitle">Place Vendôme • Paris</div>
          <span className="jea-login-badge">RESTRICTED ATELIER CONSOLE</span>
        </div>

        {error && (
          <div className="jea-login-alert danger" role="alert">
            <FiLock />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="jea-form-group">
            <label className="jea-form-label" htmlFor="admin-email">
              Administrator Email
            </label>
            <div className="jea-input-wrap">
              <FiMail className="jea-input-icon" />
              <input
                id="admin-email"
                type="email"
                className="jea-admin-input"
                placeholder="admin@jea-hautejoaillerie.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoFocus
                required
              />
            </div>
          </div>

          <div className="jea-form-group">
            <label className="jea-form-label" htmlFor="admin-password">
              Security Key / Password
            </label>
            <div className="jea-input-wrap">
              <FiLock className="jea-input-icon" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className="jea-admin-input"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="jea-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="jea-btn-admin-primary"
            disabled={loading}
          >
            <span>{loading ? 'Authenticating...' : 'Authorize Access'}</span>
            <FiArrowRight />
          </button>
        </form>

        {/* Demo Credentials Helper Pill */}
        <div className="jea-login-demo-helper">
          <div className="jea-login-demo-text">
            For initial testing with seeded administrator credentials:
          </div>
          <button
            type="button"
            className="jea-btn-fill-demo"
            onClick={handleFillDemo}
          >
            Auto-fill Admin Credentials
          </button>
        </div>

        {/* Return to Public Website */}
        <div className="jea-login-back-store">
          <button
            type="button"
            className="jea-btn-link-store"
            onClick={onBackToStore}
          >
            &larr; Return to Public High-Jewellery Maison
          </button>
        </div>

      </div>
    </div>
  );
}

