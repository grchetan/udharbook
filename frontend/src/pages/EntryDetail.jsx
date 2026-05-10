// =============================================
// Entry Detail Page - Full Info + Payment History
// =============================================

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { entryService } from '../services/api';
import { getWhatsAppLink } from '../services/notificationService';
import {
  formatCurrency, formatDate, formatDateTime,
  getInitials, getAvatarColor, getDueDateStatus
} from '../utils/helpers';
import toast from 'react-hot-toast';
import '../css/entries.css';

const EntryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentNote, setPaymentNote] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    loadEntry();
  }, [id]);

  const loadEntry = async () => {
    try {
      const data = await entryService.getOne(id);
      setEntry(data.entry);
    } catch {
      toast.error('Entry nahi mili');
      navigate('/entries');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async () => {
    if (!window.confirm('Poori entry paid mark karein?')) return;
    try {
      const data = await entryService.markPaid(id);
      setEntry(data.entry);
      toast.success('Paid mark ho gayi! ✅');
    } catch {
      toast.error('Error aaya');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Entry permanently delete karein?')) return;
    try {
      await entryService.delete(id);
      toast.success('Entry delete ho gayi!');
      navigate('/entries');
    } catch {
      toast.error('Delete nahi ho saka');
    }
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    if (!paymentAmount || paymentAmount <= 0) return toast.error('Valid amount dalein');
    
    const remaining = entry.totalPayableAmount - (entry.paidAmount || 0);
    if (parseFloat(paymentAmount) > remaining) {
      return toast.error(`Maximum ${formatCurrency(remaining)} de sakte hain`);
    }

    setPaymentLoading(true);
    try {
      const data = await entryService.addPayment(id, { amount: paymentAmount, note: paymentNote });
      setEntry(data.entry);
      setPaymentAmount('');
      setPaymentNote('');
      setShowPaymentForm(false);
      toast.success('Payment record ho gayi! 💸');
    } catch {
      toast.error('Payment add nahi ho saki');
    } finally {
      setPaymentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  if (!entry) return null;

  const remaining = entry.totalPayableAmount - (entry.paidAmount || 0);
  const dueStatus = getDueDateStatus(entry.dueDate, entry.status);
  const paidPercent = Math.min((entry.paidAmount / entry.totalPayableAmount) * 100, 100);

  return (
    <div className="detail-page animate-fadeInUp">

      {/* Back button */}
      <div style={{ marginBottom: '20px' }}>
        <button onClick={() => navigate('/entries')} className="btn btn-secondary btn-sm">
          ← Wapas
        </button>
      </div>

      {/* Header Card */}
      <div className="detail-header-card">
        <div
          className="detail-avatar"
          style={{ background: getAvatarColor(entry.personName) }}
        >
          {getInitials(entry.personName)}
        </div>

        <div className="detail-header-info">
          <h2>{entry.personName}</h2>
          {entry.contactNumber && (
            <p>📱 {entry.contactNumber}</p>
          )}
          {entry.description && (
            <p style={{ marginTop: '6px', fontSize: '0.85rem' }}>📝 {entry.description}</p>
          )}
          <div style={{ marginTop: '8px' }}>
            <span className={`badge badge-${entry.status} ${dueStatus.className === 'overdue' ? 'badge-overdue' : ''}`}>
              {entry.status === 'paid' ? '✅ Paid' : entry.status === 'partial' ? '⚡ Partial' : '⏳ Unpaid'}
            </span>
          </div>
        </div>

        <div className="detail-header-actions">
          {entry.status !== 'paid' && (
            <button className="btn btn-success btn-sm" onClick={handleMarkPaid}>✅ Paid</button>
          )}
          {entry.status !== 'paid' && (
            <button className="btn btn-primary btn-sm" onClick={() => setShowPaymentForm(!showPaymentForm)}>
              💸 Payment
            </button>
          )}
          {entry.contactNumber && (
            <a
              href={getWhatsAppLink(entry.contactNumber, entry.personName, remaining, entry.dueDate)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm"
              style={{ background: 'rgba(37,211,102,0.15)', color: '#25d366', border: '1px solid rgba(37,211,102,0.3)' }}
            >
              💬 WhatsApp
            </a>
          )}
          <Link to={`/entries/edit/${entry._id}`} className="btn btn-secondary btn-sm">✏️ Edit</Link>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>🗑️</button>
        </div>
      </div>

      {/* Amount Cards */}
      <div className="detail-info-grid">
        <div className="detail-info-card" style={{ borderColor: 'rgba(124,111,255,0.2)' }}>
          <div className="detail-info-label">Total Amount</div>
          <div className="detail-info-value" style={{ color: 'var(--accent-primary)' }}>
            {formatCurrency(entry.totalPayableAmount)}
          </div>
        </div>
        <div className="detail-info-card" style={{ borderColor: remaining > 0 ? 'rgba(255,87,87,0.2)' : 'rgba(34,211,165,0.2)' }}>
          <div className="detail-info-label">Baaki Hai</div>
          <div className="detail-info-value" style={{ color: remaining > 0 ? 'var(--accent-danger)' : 'var(--accent-success)' }}>
            {formatCurrency(remaining)}
          </div>
        </div>
        <div className="detail-info-card" style={{ borderColor: 'rgba(34,211,165,0.2)' }}>
          <div className="detail-info-label">Paid Hua</div>
          <div className="detail-info-value" style={{ color: 'var(--accent-success)' }}>
            {formatCurrency(entry.paidAmount || 0)}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {entry.paidAmount > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <span>Recovery Progress</span>
            <span>{Math.round(paidPercent)}%</span>
          </div>
          <div className="progress-bar-wrap" style={{ height: '8px', minWidth: 'auto' }}>
            <div className="progress-bar-fill" style={{ width: `${paidPercent}%` }} />
          </div>
        </div>
      )}

      {/* Dates Info */}
      <div className="detail-info-grid" style={{ marginBottom: '20px' }}>
        <div className="detail-info-card">
          <div className="detail-info-label">Diya Tha</div>
          <div style={{ fontSize: '0.95rem', fontWeight: 500 }}>{formatDate(entry.givenDate)}</div>
        </div>
        <div className="detail-info-card">
          <div className="detail-info-label">Due Date</div>
          <div style={{ fontSize: '0.95rem', fontWeight: 500 }} className={dueStatus.className}>
            {formatDate(entry.dueDate)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            {entry.dueTime} baje reminder
          </div>
        </div>
        {entry.interestValue > 0 && (
          <div className="detail-info-card">
            <div className="detail-info-label">Byaaj</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 500 }}>
              {entry.interestType === 'percentage' ? `${entry.interestValue}%` : formatCurrency(entry.interestValue)}
            </div>
          </div>
        )}
      </div>

      {/* Add Payment Form */}
      {showPaymentForm && (
        <div className="payment-add-form animate-fadeIn" style={{ marginBottom: '20px' }}>
          <h4 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>💸</span> Payment Add Karein
          </h4>
          <form onSubmit={handleAddPayment}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Amount (₹) * — Max: {formatCurrency(remaining)}</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="Kitna mila?"
                  value={paymentAmount}
                  onChange={e => setPaymentAmount(e.target.value)}
                  max={remaining}
                  min="1"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Note (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Payment ka note"
                  value={paymentNote}
                  onChange={e => setPaymentNote(e.target.value)}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn btn-success" disabled={paymentLoading}>
                {paymentLoading ? 'Save ho raha...' : '✅ Payment Record Karein'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowPaymentForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payment History */}
      {entry.paymentHistory?.length > 0 && (
        <div className="payment-history-section">
          <div className="section-header">
            <div className="section-title">💰 Payment History</div>
          </div>
          {entry.paymentHistory.map((payment, i) => (
            <div key={i} className="payment-history-item">
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                  {payment.note || 'Payment received'}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {formatDateTime(payment.date)}
                </div>
              </div>
              <div style={{ color: 'var(--accent-success)', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                +{formatCurrency(payment.amount)}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default EntryDetail;
