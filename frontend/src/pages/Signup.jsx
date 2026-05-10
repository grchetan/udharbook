// =============================================
// Signup Page
// =============================================

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import '../css/auth.css';

const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (form.password !== form.confirmPassword) {
      return setError('Dono passwords same hone chahiye');
    }
    if (form.password.length < 6) {
      return setError('Password kam se kam 6 characters ka hona chahiye');
    }

    setLoading(true);
    setError('');

    try {
      await signup(form.name, form.email, form.password, form.phone);
      toast.success('Account ban gaya! Welcome 🎉');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Account banane mein error aaya');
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

        {/* Signup Card */}
        <div className="auth-card">
          <h2 className="auth-card-title">Account Banayein ✨</h2>
          <p className="auth-card-subtitle">Free mein register karein, koi credit card nahi chahiye</p>

          {error && (
            <div className="error-message">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Name */}
            <div className="form-group">
              <label className="form-label">Poora Naam *</label>
              <div className="auth-input-icon-wrap">
                <span className="auth-input-icon">👤</span>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="Aapka naam"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label">Email Address *</label>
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
                />
              </div>
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label">Mobile Number</label>
              <div className="auth-input-icon-wrap">
                <span className="auth-input-icon">📱</span>
                <input
                  type="tel"
                  name="phone"
                  className="form-input"
                  placeholder="10 digit mobile number"
                  value={form.phone}
                  onChange={handleChange}
                  maxLength={10}
                />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label">Password *</label>
              <div className="auth-input-icon-wrap">
                <span className="auth-input-icon">🔒</span>
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  className="form-input"
                  placeholder="Kam se kam 6 characters"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <span className="password-toggle" onClick={() => setShowPass(!showPass)}>
                  {showPass ? '🙈' : '👁️'}
                </span>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label">Password Confirm Karein *</label>
              <div className="auth-input-icon-wrap">
                <span className="auth-input-icon">🔐</span>
                <input
                  type={showPass ? 'text' : 'password'}
                  name="confirmPassword"
                  className="form-input"
                  placeholder="Password dobara dalein"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                  Account ban raha hai...
                </>
              ) : (
                'Free Account Banayein 🚀'
              )}
            </button>
          </form>

          <div className="auth-footer">
            Account pehle se hai?{' '}
            <Link to="/login">Login karein</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
