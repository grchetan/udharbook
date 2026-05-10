// =============================================
// Add / Edit Entry Page
// =============================================

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { entryService, contactService } from '../services/api';
import { calculateTotal, formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';
import '../css/entries.css';

const today = new Date().toISOString().split('T')[0];

const defaultForm = {
  personName: '',
  contactNumber: '',
  principalAmount: '',
  interestType: 'none',
  interestValue: '',
  description: '',
  givenDate: today,
  dueDate: '',
  dueTime: '10:00',
  reminderEnabled: true,
  customReminderTime: '',
  status: 'unpaid',
};

const AddEntry = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Edit mode ke liye
  const isEdit = !!id;

  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [showContactSuggestions, setShowContactSuggestions] = useState(false);

  // Total amount calculated
  const totalPayable = calculateTotal(form.principalAmount, form.interestType, form.interestValue);

  // Edit mode mein data load karo
  useEffect(() => {
    if (isEdit) {
      loadEntry();
    }
    loadContacts();
  }, [id]);

  const loadEntry = async () => {
    try {
      const data = await entryService.getOne(id);
      const e = data.entry;
      setForm({
        personName: e.personName,
        contactNumber: e.contactNumber || '',
        principalAmount: e.principalAmount,
        interestType: e.interestType || 'none',
        interestValue: e.interestValue || '',
        description: e.description || '',
        givenDate: e.givenDate?.split('T')[0] || today,
        dueDate: e.dueDate?.split('T')[0] || '',
        dueTime: e.dueTime || '10:00',
        reminderEnabled: e.reminderEnabled !== false,
        customReminderTime: e.customReminderTime || '',
        status: e.status,
      });
    } catch {
      toast.error('Entry load nahi ho saki');
      navigate('/entries');
    }
  };

  const loadContacts = async () => {
    try {
      const data = await contactService.getAll();
      setContacts(data.contacts || []);
    } catch {}
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Contact suggestion select karo
  const selectContact = (contact) => {
    setForm(prev => ({
      ...prev,
      personName: contact.name,
      contactNumber: contact.phone || prev.contactNumber
    }));
    setShowContactSuggestions(false);
  };

  // Filtered suggestions
  const suggestions = form.personName.length > 1
    ? contacts.filter(c =>
        c.name.toLowerCase().includes(form.personName.toLowerCase())
      ).slice(0, 5)
    : [];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.dueDate) {
      return toast.error('Due date zaroori hai');
    }
    if (!form.principalAmount || form.principalAmount <= 0) {
      return toast.error('Valid amount dalein');
    }

    setLoading(true);
    try {
      const payload = { ...form, totalPayableAmount: totalPayable };

      if (isEdit) {
        await entryService.update(id, payload);
        toast.success('Entry update ho gayi! ✅');
      } else {
        await entryService.create(payload);
        toast.success('Naya udhar add ho gaya! 💰');
      }

      navigate('/entries');
    } catch (err) {
      toast.error(err.message || 'Error aaya, dobara try karo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page animate-fadeInUp">

      {/* Page Header */}
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <div className="page-header-text">
          <h1>{isEdit ? '✏️ Entry Edit Karein' : '➕ Naya Udhar Add Karein'}</h1>
          <p>{isEdit ? 'Entry ki details update karein' : 'Kisi ko diye paise ka record rakhein'}</p>
        </div>
        <button onClick={() => navigate('/entries')} className="btn btn-secondary">
          ← Wapas
        </button>
      </div>

      <form onSubmit={handleSubmit}>

        {/* Personal Info */}
        <div className="form-card">
          <div className="form-card-title">
            <div className="form-card-title-icon">👤</div>
            Person Ki Jankari
          </div>

          <div className="form-row">
            {/* Person Name */}
            <div className="form-group" style={{ position: 'relative' }}>
              <label className="form-label">Naam *</label>
              <input
                type="text"
                name="personName"
                className="form-input"
                placeholder="Jis ko diya uska naam"
                value={form.personName}
                onChange={handleChange}
                onFocus={() => setShowContactSuggestions(true)}
                onBlur={() => setTimeout(() => setShowContactSuggestions(false), 200)}
                required
                autoComplete="off"
              />
              {/* Contact Suggestions Dropdown */}
              {showContactSuggestions && suggestions.length > 0 && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50,
                  background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-md)', overflow: 'hidden',
                  boxShadow: 'var(--shadow-md)', marginTop: '4px'
                }}>
                  {suggestions.map(c => (
                    <div
                      key={c._id}
                      onMouseDown={() => selectContact(c)}
                      style={{
                        padding: '10px 14px', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: '10px',
                        transition: 'background 0.15s',
                        fontSize: '0.88rem'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <span>👤</span>
                      <div>
                        <div style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{c.name}</div>
                        {c.phone && <div style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>{c.phone}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label">Mobile Number</label>
              <input
                type="tel"
                name="contactNumber"
                className="form-input"
                placeholder="10 digit number"
                value={form.contactNumber}
                onChange={handleChange}
                maxLength={12}
              />
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description / Note</label>
            <textarea
              name="description"
              className="form-textarea"
              placeholder="Kyun diya? Koi khaas baat? (Optional)"
              value={form.description}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Amount Details */}
        <div className="form-card">
          <div className="form-card-title">
            <div className="form-card-title-icon">💰</div>
            Raqam Ki Jankari
          </div>

          <div className="form-row">
            {/* Principal Amount */}
            <div className="form-group">
              <label className="form-label">Principal Amount (₹) *</label>
              <input
                type="number"
                name="principalAmount"
                className="form-input"
                placeholder="Kitne rupye diye?"
                value={form.principalAmount}
                onChange={handleChange}
                required
                min="1"
              />
            </div>

            {/* Interest Type */}
            <div className="form-group">
              <label className="form-label">Byaaj Ka Prakar</label>
              <select
                name="interestType"
                className="form-select"
                value={form.interestType}
                onChange={handleChange}
              >
                <option value="none">Koi Byaaj Nahi</option>
                <option value="flat">Fixed Amount (₹)</option>
                <option value="percentage">Percentage (%)</option>
              </select>
            </div>
          </div>

          {/* Interest Value - sirf tab dikhao jab interest selected ho */}
          {form.interestType !== 'none' && (
            <div className="form-group animate-fadeIn">
              <label className="form-label">
                {form.interestType === 'flat' ? 'Byaaj Amount (₹)' : 'Byaaj Percentage (%)'}
              </label>
              <input
                type="number"
                name="interestValue"
                className="form-input"
                placeholder={form.interestType === 'flat' ? 'Byaaj kitna?' : 'Kitne %?'}
                value={form.interestValue}
                onChange={handleChange}
                min="0"
                step={form.interestType === 'percentage' ? '0.1' : '1'}
              />
            </div>
          )}

          {/* Total Amount Display */}
          {form.principalAmount && (
            <div className="amount-calculated animate-fadeIn">
              <div className="amount-calculated-label">✅ Kul Wapasible Raqam</div>
              <div className="amount-calculated-value">{formatCurrency(totalPayable)}</div>
              {form.interestType !== 'none' && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  ₹{form.principalAmount} + {form.interestType === 'flat' ? `₹${form.interestValue || 0}` : `${form.interestValue || 0}%`} byaaj
                </div>
              )}
            </div>
          )}
        </div>

        {/* Date & Time */}
        <div className="form-card">
          <div className="form-card-title">
            <div className="form-card-title-icon">📅</div>
            Date & Reminder
          </div>

          <div className="form-row">
            {/* Given Date */}
            <div className="form-group">
              <label className="form-label">Dene Ki Tarikh *</label>
              <input
                type="date"
                name="givenDate"
                className="form-input"
                value={form.givenDate}
                onChange={handleChange}
                required
              />
            </div>

            {/* Due Date */}
            <div className="form-group">
              <label className="form-label">Wapasi Ki Tarikh *</label>
              <input
                type="date"
                name="dueDate"
                className="form-input"
                value={form.dueDate}
                onChange={handleChange}
                required
                min={form.givenDate}
              />
            </div>
          </div>

          <div className="form-row">
            {/* Due Time */}
            <div className="form-group">
              <label className="form-label">Due Time</label>
              <input
                type="time"
                name="dueTime"
                className="form-input"
                value={form.dueTime}
                onChange={handleChange}
              />
              <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '4px' }}>
                Default: 10:00 AM
              </small>
            </div>

            {/* Custom Reminder Time */}
            {form.reminderEnabled && (
              <div className="form-group animate-fadeIn">
                <label className="form-label">Custom Reminder Time</label>
                <input
                  type="time"
                  name="customReminderTime"
                  className="form-input"
                  value={form.customReminderTime}
                  onChange={handleChange}
                />
                <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '4px' }}>
                  Khali chodo toh due time par reminder aayega
                </small>
              </div>
            )}
          </div>

          {/* Reminder Toggle */}
          <div className="form-group">
            <label className="toggle-wrapper">
              <label className="toggle">
                <input
                  type="checkbox"
                  name="reminderEnabled"
                  checked={form.reminderEnabled}
                  onChange={handleChange}
                />
                <span className="toggle-slider" />
              </label>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                  🔔 Reminder Chalaye
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Due date par notification aayega
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/entries')}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ minWidth: '160px' }}
          >
            {loading ? (
              <>
                <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                Save ho raha hai...
              </>
            ) : isEdit ? '✅ Update Karein' : '💰 Udhar Add Karein'}
          </button>
        </div>

      </form>
    </div>
  );
};

export default AddEntry;
