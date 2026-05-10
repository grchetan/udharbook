// =============================================
// Contacts Page
// =============================================

import { useState, useEffect } from 'react';
import { contactService } from '../services/api';
import { getInitials, getAvatarColor } from '../utils/helpers';
import toast from 'react-hot-toast';

const Contacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', notes: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadContacts(); }, []);

  const loadContacts = async () => {
    try {
      const data = await contactService.getAll();
      setContacts(data.contacts || []);
    } catch { toast.error('Contacts load nahi hue'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) return toast.error('Naam zaroori hai');
    setSaving(true);
    try {
      const data = await contactService.create(form);
      setContacts(prev => [data.contact, ...prev]);
      setForm({ name: '', phone: '', email: '', notes: '' });
      setShowForm(false);
      toast.success('Contact add ho gaya! 👤');
    } catch { toast.error('Contact add nahi ho saka'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Contact delete karein?')) return;
    try {
      await contactService.delete(id);
      setContacts(prev => prev.filter(c => c._id !== id));
      toast.success('Contact delete ho gaya!');
    } catch { toast.error('Delete nahi ho saka'); }
  };

  return (
    <div className="entries-page animate-fadeInUp">
      <div className="page-header">
        <div className="page-header-text">
          <h1>👥 Contacts</h1>
          <p>{contacts.length} saved contacts</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '➕ Add Contact'}
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="form-card animate-fadeIn" style={{ marginBottom: '20px' }}>
          <div className="form-card-title">
            <div className="form-card-title-icon">👤</div>
            Naya Contact
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Naam *</label>
                <input type="text" className="form-input" placeholder="Contact ka naam" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input type="tel" className="form-input" placeholder="Mobile number" value={form.phone} onChange={e => setForm(p => ({...p, phone: e.target.value}))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <input type="text" className="form-input" placeholder="Koi note (optional)" value={form.notes} onChange={e => setForm(p => ({...p, notes: e.target.value}))} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : '✅ Save Contact'}
            </button>
          </form>
        </div>
      )}

      {/* Contact List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><div className="spinner"/></div>
      ) : contacts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👥</div>
          <h3>Koi contact nahi hai</h3>
          <p>Contacts add karein ya udhar entry banate waqt auto-save hoga</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
          {contacts.map(contact => (
            <div key={contact._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div className="sidebar-avatar" style={{ background: getAvatarColor(contact.name), width: '44px', height: '44px', fontSize: '1rem', borderRadius: '12px' }}>
                {getInitials(contact.name)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{contact.name}</div>
                {contact.phone && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>📱 {contact.phone}</div>}
                {contact.notes && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>📝 {contact.notes}</div>}
                {contact.usageCount > 0 && <div style={{ fontSize: '0.72rem', color: 'var(--accent-primary)', marginTop: '4px' }}>🔄 {contact.usageCount} baar use hua</div>}
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {contact.phone && (
                  <a href={`tel:${contact.phone}`} className="btn btn-icon btn-sm" title="Call karo">📞</a>
                )}
                <button className="btn btn-icon btn-sm" onClick={() => handleDelete(contact._id)} style={{ color: 'var(--accent-danger)' }} title="Delete">🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Contacts;
