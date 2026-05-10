// =============================================
// Dashboard Page
// =============================================

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { statsService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  formatCurrency, formatDate, getInitials,
  getAvatarColor, isOverdue
} from '../utils/helpers';
import { getWhatsAppLink as getWA } from '../services/notificationService';
import '../css/dashboard.css';

// Greeting based on time
const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Suprabhat 🌅';
  if (h < 17) return 'Namaskar 🌤️';
  return 'Shubh Sandhya 🌙';
};

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [todayReminders, setTodayReminders] = useState([]);
  const [recentEntries, setRecentEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await statsService.getDashboard();
      setStats(data.stats);
      setTodayReminders(data.todayReminders || []);
      setRecentEntries(data.recentEntries || []);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p style={{ color: 'var(--text-muted)' }}>Dashboard load ho raha hai...</p>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Udhar',
      value: formatCurrency(stats?.totalUdhar || 0),
      icon: '💰',
      className: 'stat-card-1',
      sub: `${stats?.totalEntries || 0} total entries`
    },
    {
      label: 'Baaki Pending',
      value: formatCurrency(stats?.totalPending || 0),
      icon: '⏳',
      className: 'stat-card-2',
      sub: `${stats?.unpaidEntries || 0} entries pending`
    },
    {
      label: 'Wapas Mila',
      value: formatCurrency(stats?.totalPaid || 0),
      icon: '✅',
      className: 'stat-card-3',
      sub: `${stats?.paidEntries || 0} entries complete`
    },
    {
      label: 'Overdue',
      value: formatCurrency(stats?.overdueAmount || 0),
      icon: '⚠️',
      className: 'stat-card-4',
      sub: `${stats?.overdueCount || 0} entries overdue`
    },
  ];

  return (
    <div className="dashboard">

      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-text">
          <div className="greeting-time">{getGreeting()}</div>
          <h1>Welcome, {user?.name?.split(' ')[0]} 👋</h1>
          <p>Aaj {new Date().toLocaleDateString('hi-IN', { weekday: 'long', day: 'numeric', month: 'long' })} hai</p>
        </div>
        <Link to="/add-entry" className="btn btn-primary">
          ➕ Naya Udhar
        </Link>
      </div>

      {/* Overdue Alert */}
      {stats?.overdueCount > 0 && (
        <div className="overdue-banner animate-fadeIn">
          <div className="overdue-banner-icon">🚨</div>
          <div className="overdue-banner-text">
            <h4>{stats.overdueCount} Entries Overdue Hain!</h4>
            <p>Total {formatCurrency(stats.overdueAmount)} ki recovery pending hai</p>
          </div>
          <Link to="/entries?filter=overdue" className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }}>
            Dekho
          </Link>
        </div>
      )}

      {/* Stats Grid */}
      <div className="stats-grid stagger">
        {statCards.map((card, i) => (
          <div key={i} className={`stat-card ${card.className} animate-fadeInUp`} style={{ animationDelay: `${i * 0.08}s` }}>
            <div className="stat-icon">{card.icon}</div>
            <div className="stat-label">{card.label}</div>
            <div className="stat-value">{card.value}</div>
            <div className="stat-subtext">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="dashboard-grid">

        {/* Recent Activity */}
        <div className="recent-section animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
          <div className="section-header">
            <div className="section-title">
              <div className="section-title-icon">📋</div>
              Haaliya Entries
            </div>
            <Link to="/entries" className="btn btn-secondary btn-sm">Sab Dekho</Link>
          </div>

          {recentEntries.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <h3>Koi entry nahi hai</h3>
              <p>Pehla udhar add karein</p>
              <Link to="/add-entry" className="btn btn-primary btn-sm" style={{ marginTop: '12px' }}>
                Abhi Add Karo
              </Link>
            </div>
          ) : (
            <div className="activity-list">
              {recentEntries.map(entry => {
                const remaining = entry.totalPayableAmount - (entry.paidAmount || 0);
                return (
                  <Link
                    key={entry._id}
                    to={`/entries/${entry._id}`}
                    className="activity-item"
                  >
                    <div
                      className="activity-avatar"
                      style={{ background: getAvatarColor(entry.personName) }}
                    >
                      {getInitials(entry.personName)}
                    </div>
                    <div className="activity-info">
                      <div className="activity-name">{entry.personName}</div>
                      <div className="activity-date">
                        {new Date(entry.createdAt).toLocaleDateString('hi-IN')}
                      </div>
                    </div>
                    <div className="activity-amount">
                      <div className="activity-amount-value">
                        {formatCurrency(entry.totalPayableAmount)}
                      </div>
                      <div>
                        <span className={`badge badge-${entry.status}`}>
                          {entry.status === 'paid' ? 'Paid' : entry.status === 'partial' ? 'Partial' : 'Unpaid'}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Today Reminders */}
        <div className="reminders-panel animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
          <div className="section-header">
            <div className="section-title">
              <div className="section-title-icon">🔔</div>
              Aaj Ke Reminders
            </div>
            <Link to="/reminders" className="btn btn-secondary btn-sm">Sab</Link>
          </div>

          {todayReminders.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 20px' }}>
              <div className="empty-state-icon">✨</div>
              <h3>Aaj koi reminder nahi</h3>
              <p style={{ fontSize: '0.8rem' }}>Sab theek hai!</p>
            </div>
          ) : (
            todayReminders.map(reminder => (
              <div key={reminder.id} className="reminder-item">
                <div className="reminder-bell">🔔</div>
                <div className="reminder-info">
                  <div className="reminder-name">{reminder.personName}</div>
                  <div className="reminder-amount">{formatCurrency(reminder.amount)}</div>
                  <div className="reminder-time">Due: {reminder.dueTime}</div>
                </div>
                {reminder.contactNumber && (
                  <a
                    href={getWA(reminder.contactNumber, reminder.personName, reminder.amount, new Date())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="reminder-whatsapp-btn"
                    title="WhatsApp par remind karo"
                    onClick={e => e.stopPropagation()}
                  >
                    💬
                  </a>
                )}
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
