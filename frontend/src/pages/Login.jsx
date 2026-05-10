// =============================================
// Login Page
// =============================================

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import '../css/auth.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(form.email, form.password);
      toast.success('Login successful! 🎉');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login mein error aaya');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">

        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">💸</div>
          <h1>UdharBook</h1>
          <p>Smart Udhar & Loan Management</p>
        </div>

        {/* Login Card */}
        <div className="auth-card">
          <h2 className="auth-card-title">Wapas Aa Gaye! 👋</h2>
          <p className="auth-card-subtitle">Apne account mein login karein</p>

          {/* Error */}
          {error && (
            <div className="error-message">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="auth-input-icon-wrap">
                <span className="auth-input-icon">📧</span>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="aapka@email.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="auth-input-icon-wrap">
                <span className="auth-input-icon">🔒</span>
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  className="form-input"
                  placeholder="Apna password dalein"
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                />
                <span
                  className="password-toggle"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? '🙈' : '👁️'}
                </span>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                  Login ho raha hai...
                </>
              ) : (
                'Login Karein →'
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="auth-footer">
            Account nahi hai?{' '}
            <Link to="/signup">Abhi banayein</Link>
          </div>
        </div>

        {/* Demo hint */}
        <p style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '16px' }}>
          🔒 Aapka data safe aur secure hai
        </p>
      </div>
    </div>
  );
};

export default Login;
