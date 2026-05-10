// =============================================
// All Entries Page - With Search & Filters
// =============================================

import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { entryService } from '../services/api';
import {
  formatCurrency, formatDate, getInitials,
  getAvatarColor, getDueDateStatus, exportToCSV
} from '../utils/helpers';
import toast from 'react-hot-toast';
import '../css/entries.css';

const FILTERS = [
  { key: 'all', label: 'Sab' },
  { key: 'unpaid', label: 'Unpaid' },
  { key: 'partial', label: 'Partial' },
  { key: 'paid', label: 'Paid' },
  { key: 'overdue', label: '⚠️ Overdue' },
];

const Entries = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(searchParams.get('filter') || 'all');
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    loadEntries();
  }, [filter, search]);

  const loadEntries = async () => {
    setLoading(true);
    try {
      const params = { status: filter, page: 1, limit: 50 };
      if (search) params.search = search;

      const data = await entryService.getAll(params);
      setEntries(data.entries || []);
      setPagination(data.pagination || {});
    } catch (err) {
      toast.error('Entries load nahi huin');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yeh entry delete karein? Yeh undo nahi hogi!')) return;
    try {
      await entryService.delete(id);
      toast.success('Entry delete ho gayi!');
      setEntries(prev => prev.filter(e => e._id !== id));
    } catch {
      toast.error('Delete nahi ho saka');
    }
  };

  const handleMarkPaid = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Yeh entry paid mark karein?')) return;
    try {
      await entryService.markPaid(id);
      toast.success('Paid mark ho gayi! ✅');
      setEntries(prev => prev.map(entry =>
        entry._id === id
          ? { ...entry, status: 'paid', paidAmount: entry.totalPayableAmount }
          : entry
      ));
    } catch {
      toast.error('Error aaya');
    }
  };

  const handleExport = () => {
    exportToCSV(entries);
    toast.success('CSV download ho rahi hai!');
  };

  return (
    <div className="entries-page animate-fadeInUp">

      {/* Header */}
      <div className="page-header">
        <div className="page-header-text">
          <h1>📋 Saari Entries</h1>
          <p>{pagination.total || entries.length} total entries</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleExport} className="btn btn-secondary btn-sm">
            📥 Export CSV
          </button>
          <Link to="/add-entry" className="btn btn-primary">
            ➕ Naya Udhar
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="form-input"
            placeholder="Naam ya number se dhundein..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-tabs">
          {FILTERS.map(f => (
            <button
              key={f.key}
              className={`filter-tab ${filter === f.key ? 'active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
          <div className="spinner" />
        </div>
      ) : entries.length === 0 ? (
        /* Empty State */
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>Koi entry nahi mili</h3>
          <p>{search ? 'Search clear karein ya alag naam dhundein' : 'Pehla udhar add karein!'}</p>
          {!search && (
            <Link to="/add-entry" className="btn btn-primary" style={{ marginTop: '16px' }}>
              ➕ Pehla Udhar Add Karein
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="entries-table-wrap">
            <table className="entries-table">
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Raqam</th>
                  <th>Baaki</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map(entry => {
                  const remaining = entry.totalPayableAmount - (entry.paidAmount || 0);
                  const dueStatus = getDueDateStatus(entry.dueDate, entry.status);

                  return (
                    <tr key={entry._id} onClick={() => navigate(`/entries/${entry._id}`)}>
                      <td>
                        <div className="entry-person">
                          <div
                            className="entry-avatar"
                            style={{ background: getAvatarColor(entry.personName) }}
                          >
                            {getInitials(entry.personName)}
                          </div>
                          <div>
                            <div className="entry-person-name">{entry.personName}</div>
                            {entry.contactNumber && (
                              <div className="entry-person-phone">📱 {entry.contactNumber}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="entry-amount">{formatCurrency(entry.totalPayableAmount)}</div>
                        {entry.interestValue > 0 && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            + {entry.interestType === 'percentage' ? `${entry.interestValue}%` : formatCurrency(entry.interestValue)} byaaj
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: remaining > 0 ? 'var(--accent-danger)' : 'var(--accent-success)' }}>
                          {formatCurrency(remaining)}
                        </div>
                        {entry.paidAmount > 0 && (
                          <div className="progress-bar-wrap">
                            <div
                              className="progress-bar-fill"
                              style={{ width: `${Math.min((entry.paidAmount / entry.totalPayableAmount) * 100, 100)}%` }}
                            />
                          </div>
                        )}
                      </td>
                      <td>
                        <div className={`entry-due-date ${dueStatus.className}`}>
                          {dueStatus.label}
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-${entry.status}`}>
                          {entry.status === 'paid' ? '✅ Paid' : entry.status === 'partial' ? '⚡ Partial' : '⏳ Unpaid'}
                        </span>
                      </td>
                      <td>
                        <div className="entry-actions" onClick={e => e.stopPropagation()}>
                          {entry.status !== 'paid' && (
                            <button
                              className="btn btn-icon btn-sm"
                              title="Paid mark karo"
                              onClick={(e) => handleMarkPaid(entry._id, e)}
                              style={{ color: 'var(--accent-success)' }}
                            >✅</button>
                          )}
                          <Link
                            to={`/entries/edit/${entry._id}`}
                            className="btn btn-icon btn-sm"
                            title="Edit"
                          >✏️</Link>
                          <button
                            className="btn btn-icon btn-sm"
                            title="Delete"
                            onClick={(e) => { e.stopPropagation(); handleDelete(entry._id); }}
                            style={{ color: 'var(--accent-danger)' }}
                          >🗑️</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="entries-card-list">
            {entries.map(entry => {
              const remaining = entry.totalPayableAmount - (entry.paidAmount || 0);
              const dueStatus = getDueDateStatus(entry.dueDate, entry.status);
              return (
                <div key={entry._id} className="entry-card" onClick={() => navigate(`/entries/${entry._id}`)}>
                  <div className="entry-card-header">
                    <div className="entry-person">
                      <div className="entry-avatar" style={{ background: getAvatarColor(entry.personName) }}>
                        {getInitials(entry.personName)}
                      </div>
                      <div>
                        <div className="entry-person-name">{entry.personName}</div>
                        {entry.contactNumber && <div className="entry-person-phone">{entry.contactNumber}</div>}
                      </div>
                    </div>
                    <span className={`badge badge-${entry.status}`}>
                      {entry.status === 'paid' ? 'Paid' : entry.status === 'partial' ? 'Partial' : 'Unpaid'}
                    </span>
                  </div>
                  <div className="entry-card-body">
                    <div className="entry-card-field">
                      <span className="entry-card-field-label">Total</span>
                      <span className="entry-card-field-value">{formatCurrency(entry.totalPayableAmount)}</span>
                    </div>
                    <div className="entry-card-field">
                      <span className="entry-card-field-label">Baaki</span>
                      <span className="entry-card-field-value" style={{ color: remaining > 0 ? 'var(--accent-danger)' : 'var(--accent-success)' }}>
                        {formatCurrency(remaining)}
                      </span>
                    </div>
                    <div className="entry-card-field">
                      <span className="entry-card-field-label">Due Date</span>
                      <span className={`entry-card-field-value ${dueStatus.className}`}>{dueStatus.label}</span>
                    </div>
                    <div className="entry-card-field">
                      <span className="entry-card-field-label">Diya Tha</span>
                      <span className="entry-card-field-value">{formatDate(entry.givenDate)}</span>
                    </div>
                  </div>
                  <div className="entry-card-footer" onClick={e => e.stopPropagation()}>
                    {entry.status !== 'paid' && (
                      <button className="btn btn-success btn-sm" style={{ flex: 1 }} onClick={(e) => handleMarkPaid(entry._id, e)}>
                        ✅ Paid Mark
                      </button>
                    )}
                    <Link to={`/entries/edit/${entry._id}`} className="btn btn-secondary btn-sm">✏️</Link>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(entry._id)}>🗑️</button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default Entries;
