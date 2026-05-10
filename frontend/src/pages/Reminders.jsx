// =============================================
// Reminders Page
// =============================================

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reminderService } from '../services/api';
import {
  formatCurrency, formatDate, getInitials, getAvatarColor
} from '../utils/helpers';
import { getWhatsAppLink, requestNotificationPermission, playReminderSound } from '../services/notificationService';
import toast from 'react-hot-toast';
import '../css/entries.css';

const Reminders = () => {
  const [todayReminders, setTodayReminders] = useState([]);
  const [overdueEntries, setOverdueEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifPermission, setNotifPermission] = useState(Notification.permission);

  useEffect(() => {
    loadReminders();
  }, []);

  const loadReminders = async () => {
    try {
      const [todayData, overdueData] = await Promise.all([
        reminderService.getToday(),
        reminderService.getOverdue()
      ]);
      setTodayReminders(todayData.reminders || []);
      setOverdueEntries(overdueData.overdue || []);
    } catch (err) {
      toast.error('Reminders load nahi hue');
    } finally {
      setLoading(false);
    }
  };

  const enableNotifications = async () => {
    const granted = await requestNotificationPermission();
    setNotifPermission(Notification.permission);
    if (granted) {
      toast.success('Notifications enable ho gayi! 🔔');
    } else {
      toast.error('Notification permission denied. Browser settings mein allow karein.');
    }
  };

  const testSound = () => {
    playReminderSound();
    toast.success('Sound test! Suna? 🔊');
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="entries-page animate-fadeInUp">
      <div className="page-header">
        <div className="page-header-text">
          <h1>🔔 Reminders</h1>
          <p>Aaj ke aur overdue reminders</p>
        </div>
      </div>

      {/* Notification Permission Banner */}
      {notifPermission !== 'granted' && (
        <div style={{
          background: 'rgba(124,111,255,0.1)',
          border: '1px solid rgba(124,111,255,0.3)',
          borderRadius: 'var(--border-radius-lg)',
          padding: '16px 22px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          marginBottom: '4px'
        }}>
          <span style={{ fontSize: '1.5rem' }}>🔔</span>
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '2px' }}>Notifications Enable Karein</h4>
            <p style={{ fontSize: '0.83rem' }}>Due date par automatic reminder paane ke liye</p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-sm btn-secondary" onClick={testSound}>🔊 Test</button>
            <button className="btn btn-sm btn-primary" onClick={enableNotifications}>Enable Karein</button>
          </div>
        </div>
      )}

      {/* Overdue Alert */}
      {overdueEntries.length > 0 && (
        <div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            marginBottom: '14px'
          }}>
            <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                background: 'rgba(255,87,87,0.15)', color: 'var(--accent-danger)',
                width: '30px', height: '30px', borderRadius: '8px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem'
              }}>⚠️</span>
              Overdue Entries ({overdueEntries.length})
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '28px' }}>
            {overdueEntries.map(entry => {
              const remaining = entry.totalPayableAmount - (entry.paidAmount || 0);
              const daysPast = Math.abs(Math.ceil((new Date(entry.dueDate) - new Date()) / 86400000));

              return (
                <div key={entry._id} style={{
                  background: 'rgba(255,87,87,0.05)',
                  border: '1px solid rgba(255,87,87,0.2)',
                  borderRadius: 'var(--border-radius-lg)',
                  padding: '16px 20px',
                  display: 'flex', alignItems: 'center', gap: '14px'
                }}>
                  <div className="entry-avatar" style={{ background: getAvatarColor(entry.personName) }}>
                    {getInitials(entry.personName)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{entry.personName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--accent-danger)', marginTop: '2px' }}>
                      {daysPast} din overdue — Due tha: {formatDate(entry.dueDate)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', marginRight: '8px' }}>
                    <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--accent-danger)' }}>
                      {formatCurrency(remaining)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {entry.contactNumber && (
                      <a
                        href={getWhatsAppLink(entry.contactNumber, entry.personName, remaining, entry.dueDate)}
                        target="_blank" rel="noopener noreferrer"
                        style={{
                          width: '32px', height: '32px', borderRadius: '8px',
                          background: 'rgba(37,211,102,0.15)', color: '#25d366',
                          border: '1px solid rgba(37,211,102,0.25)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none'
                        }}
                      >💬</a>
                    )}
                    <Link
                      to={`/entries/${entry._id}`}
                      className="btn btn-secondary btn-sm"
                    >Dekho</Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Today's Reminders */}
      <div>
        <h2 style={{ fontSize: '1.05rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            background: 'rgba(255,179,71,0.15)', color: 'var(--accent-warning)',
            width: '30px', height: '30px', borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem'
          }}>🔔</span>
          Aaj Ke Reminders ({todayReminders.length})
        </h2>

        {todayReminders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✨</div>
            <h3>Aaj koi reminder nahi!</h3>
            <p>Sab entries theek hain</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {todayReminders.map(entry => {
              const remaining = entry.totalPayableAmount - (entry.paidAmount || 0);
              return (
                <div key={entry._id} style={{
                  background: 'rgba(255,179,71,0.05)',
                  border: '1px solid rgba(255,179,71,0.2)',
                  borderRadius: 'var(--border-radius-lg)',
                  padding: '16px 20px',
                  display: 'flex', alignItems: 'center', gap: '14px'
                }}>
                  <div className="entry-avatar" style={{ background: getAvatarColor(entry.personName) }}>
                    {getInitials(entry.personName)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{entry.personName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--accent-warning)', marginTop: '2px' }}>
                      🕐 Reminder: {entry.customReminderTime || entry.dueTime || '10:00'} baje
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--accent-warning)', marginRight: '8px' }}>
                    {formatCurrency(remaining)}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {entry.contactNumber && (
                      <a
                        href={getWhatsAppLink(entry.contactNumber, entry.personName, remaining, entry.dueDate)}
                        target="_blank" rel="noopener noreferrer"
                        style={{
                          width: '32px', height: '32px', borderRadius: '8px',
                          background: 'rgba(37,211,102,0.15)', color: '#25d366',
                          border: '1px solid rgba(37,211,102,0.25)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none'
                        }}
                      >💬</a>
                    )}
                    <Link to={`/entries/${entry._id}`} className="btn btn-secondary btn-sm">Dekho</Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Reminders;
