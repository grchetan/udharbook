import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { exportToCSV } from '../utils/helpers';
import { entryService } from '../services/api';
import { requestNotificationPermission } from '../services/notificationService';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user, updateUserSettings, logout } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    defaultReminderTime: user?.settings?.defaultReminderTime || '10:00',
    currency: user?.settings?.currency || '₹',
    notificationsEnabled: user?.settings?.notificationsEnabled !== false,
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserSettings({
        name: form.name, phone: form.phone,
        settings: {
          defaultReminderTime: form.defaultReminderTime,
          currency: form.currency,
          notificationsEnabled: form.notificationsEnabled,
        }
      });
      toast.success('Settings save ho gayi! ✅');
    } catch (err) {
      toast.error(err.message || 'Error aaya');
    } finally { setSaving(false); }
  };

  const handleExportAll = async () => {
    try {
      const data = await entryService.getAll({ limit: 1000 });
      exportToCSV(data.entries || []);
      toast.success('Data export ho gaya! 📥');
    } catch { toast.error('Export nahi ho saka'); }
  };

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    if (granted) toast.success('Notifications enable! 🔔');
    else toast.error('Permission denied. Browser settings mein allow karein.');
  };

  const card = { background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-xl)', padding: '28px', marginBottom: '20px' };
  const secTitle = { fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, marginBottom: '20px', paddingBottom: '14px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '8px' };

  return (
    <div style={{ maxWidth: '640px' }} className="animate-fadeInUp">
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <div className="page-header-text">
          <h1>⚙️ Settings</h1>
          <p>Profile aur preferences manage karein</p>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div style={card}>
          <div style={secTitle}><span>👤</span> Profile</div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Poora Naam</label>
              <input type="text" name="name" className="form-input" value={form.name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input type="tel" name="phone" className="form-input" value={form.phone} onChange={handleChange} placeholder="Mobile number" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email (Change nahi hogi)</label>
            <input type="email" className="form-input" value={user?.email || ''} disabled style={{ opacity: 0.5, cursor: 'not-allowed' }} />
          </div>
        </div>

        <div style={card}>
          <div style={secTitle}><span>🎛️</span> Preferences</div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Default Reminder Time</label>
              <input type="time" name="defaultReminderTime" className="form-input" value={form.defaultReminderTime} onChange={handleChange} />
              <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>Jab custom time na ho</small>
            </div>
            <div className="form-group">
              <label className="form-label">Currency Symbol</label>
              <select name="currency" className="form-select" value={form.currency} onChange={handleChange}>
                <option value="₹">₹ (Indian Rupee)</option>
                <option value="$">$ (US Dollar)</option>
                <option value="€">€ (Euro)</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="toggle-wrapper">
              <label className="toggle">
                <input type="checkbox" name="notificationsEnabled" checked={form.notificationsEnabled} onChange={handleChange} />
                <span className="toggle-slider" />
              </label>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-primary)' }}>🔔 Browser Notifications Enable</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Due date par automatic reminder paane ke liye</div>
              </div>
            </label>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving} style={{ marginBottom: '20px', width: '100%' }}>
          {saving ? '⏳ Saving...' : '✅ Settings Save Karein'}
        </button>
      </form>

      <div style={card}>
        <div style={secTitle}><span>💾</span> Data Management</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { icon: '📥', title: 'Saara Data Export Karein', sub: 'Saari entries CSV mein download ho jayengi', action: handleExportAll, btn: 'Export CSV' },
            { icon: '🔔', title: 'Browser Notification Test', sub: 'Click karein aur permission allow karein', action: handleEnableNotifications, btn: 'Enable/Test' },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: 'var(--bg-glass)', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--border-color)' }}>
              <div>
                <div style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{item.icon} {item.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>{item.sub}</div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={item.action}>{item.btn}</button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ ...card, borderColor: 'rgba(255,87,87,0.25)', background: 'rgba(255,87,87,0.03)' }}>
        <div style={{ ...secTitle, color: 'var(--accent-danger)' }}><span>⚠️</span> Danger Zone</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>Account se Logout</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Saari sessions band ho jayengi</div>
          </div>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => { if (window.confirm('Logout karna chahte hain?')) logout(); }}>
            🚪 Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
