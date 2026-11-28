import { useState, useEffect } from 'react';
import { Calendar, CalendarDays, Plus, CheckCircle2, XCircle, Clock, X, Inbox } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const STATUS_CONF = {
  pending:  { className: 'pending',  icon: <Clock size={13} />,        label: 'Pending'  },
  approved: { className: 'approved', icon: <CheckCircle2 size={13} />, label: 'Approved' },
  rejected: { className: 'rejected', icon: <XCircle size={13} />,      label: 'Rejected' },
};

const LEAVE_TYPES = ['Annual', 'Sick', 'Maternity', 'Paternity', 'Unpaid', 'Emergency'];

function daysBetween(from, to) {
  const d = (new Date(to) - new Date(from)) / (1000 * 60 * 60 * 24);
  return Math.max(1, Math.round(d) + 1);
}

export default function Leaves() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [leaves, setLeaves]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  const [formData, setFormData] = useState({
    type: 'Annual', from_date: '', to_date: ''
  });

  useEffect(() => { fetchLeaves(); }, []);

  const fetchLeaves = async () => {
    try {
      const res = await api.get('/leaves/');
      setLeaves(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leaves/', {
        type: formData.type,
        from_date: new Date(formData.from_date).toISOString(),
        to_date: new Date(formData.to_date).toISOString(),
      });
      setShowModal(false);
      setFormData({ type: 'Annual', from_date: '', to_date: '' });
      fetchLeaves();
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to apply leave');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/leaves/${id}`, { status });
      setLeaves(leaves.map(l => l.id === id ? { ...l, status } : l));
    } catch (e) { console.error(e); }
  };

  const filtered = filterStatus === 'all' ? leaves : leaves.filter(l => l.status === filterStatus);

  const counts = {
    all:      leaves.length,
    pending:  leaves.filter(l => l.status === 'pending').length,
    approved: leaves.filter(l => l.status === 'approved').length,
    rejected: leaves.filter(l => l.status === 'rejected').length,
  };

  const summaryCards = [
    { key: 'all',      label: 'Total Requests', icon: <Calendar size={20} />,      tone: 'primary' },
    { key: 'pending',  label: 'Pending',        icon: <Clock size={20} />,         tone: 'warning' },
    { key: 'approved', label: 'Approved',       icon: <CheckCircle2 size={20} />,  tone: 'success' },
    { key: 'rejected', label: 'Rejected',       icon: <XCircle size={20} />,       tone: 'danger' },
  ];

  const toneStyle = {
    primary: undefined,
    warning: { background: 'var(--warning-bg)', color: 'var(--warning-text)' },
    success: { background: 'var(--success-bg)', color: 'var(--success-text)' },
    danger:  { background: 'var(--danger-bg)',  color: 'var(--danger)' },
  };

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-eyebrow"><CalendarDays size={13} /> Time off</div>
          <h1 className="page-title">Leave management</h1>
          <p className="page-subtitle">Manage time-off requests and approvals in one place.</p>
        </div>
        {!isAdmin && (
          <div className="page-actions">
            <button className="btn" onClick={() => setShowModal(true)}>
              <Plus size={17} /> Apply for leave
            </button>
          </div>
        )}
      </div>

      <div className="stats-grid">
        {summaryCards.map(card => (
          <div
            key={card.key}
            className="stat-card"
            role="button"
            tabIndex={0}
            onClick={() => setFilterStatus(card.key)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setFilterStatus(card.key); }}
            style={{
              cursor: 'pointer',
              borderColor: filterStatus === card.key ? 'var(--primary)' : undefined,
              boxShadow: filterStatus === card.key ? '0 0 0 3px rgba(99,102,241,0.12)' : undefined,
            }}
          >
            <div className="stat-info">
              <p>{card.label}</p>
              <h3>{counts[card.key]}</h3>
            </div>
            <div className="stat-icon" style={toneStyle[card.tone]}>{card.icon}</div>
          </div>
        ))}
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              {isAdmin && <th>Employee</th>}
              <th>Leave type</th>
              <th>From</th>
              <th>To</th>
              <th>Days</th>
              <th>Status</th>
              {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={isAdmin ? 7 : 5}><div className="empty-state"><div className="spinner" /><p>Loading leave requests…</p></div></td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={isAdmin ? 7 : 5}><div className="empty-state"><Inbox size={32} /><h3>No leave requests</h3><p>Nothing to show for this filter.</p></div></td></tr>
            ) : (
              filtered.map(leave => {
                const st = STATUS_CONF[leave.status] || STATUS_CONF.pending;
                const days = daysBetween(leave.from_date, leave.to_date);
                return (
                  <tr key={leave.id}>
                    {isAdmin && (
                      <td>
                        <div className="cell-title">{leave.employee_name}</div>
                        <div className="cell-sub">Emp #{leave.employee_id}</div>
                      </td>
                    )}
                    <td style={{ fontWeight: 500 }}>{leave.type}</td>
                    <td>{new Date(leave.from_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td>{new Date(leave.to_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td>
                      <span style={{ fontWeight: 700, color: days > 5 ? 'var(--danger)' : 'var(--text-main)' }}>{days}d</span>
                    </td>
                    <td>
                      <span className={`badge ${st.className}`}>{st.icon}{st.label}</span>
                    </td>
                    {isAdmin && (
                      <td style={{ textAlign: 'right' }}>
                        {leave.status === 'pending' && (
                          <div className="table-actions">
                            <button className="action-btn" style={{ background: 'var(--success-bg)', color: 'var(--success-text)' }} onClick={() => updateStatus(leave.id, 'approved')}>
                              <CheckCircle2 size={14} /> Approve
                            </button>
                            <button className="action-btn" style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }} onClick={() => updateStatus(leave.id, 'rejected')}>
                              <XCircle size={14} /> Reject
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal-card" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h2 className="modal-title"><CalendarDays size={19} /> Apply for leave</h2>
              <button className="modal-close" onClick={() => setShowModal(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleApply}>
              <div className="form-group">
                <label>Leave type</label>
                <select required className="form-input" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                  {LEAVE_TYPES.map(t => <option key={t} value={t}>{t} leave</option>)}
                </select>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>From date</label>
                  <input required type="date" className="form-input" value={formData.from_date} onChange={e => setFormData({...formData, from_date: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>To date</label>
                  <input required type="date" className="form-input" min={formData.from_date} value={formData.to_date} onChange={e => setFormData({...formData, to_date: e.target.value})} />
                </div>
              </div>

              {formData.from_date && formData.to_date && (
                <div className="alert alert-info" style={{ marginBottom: '1rem' }}>
                  <CalendarDays size={16} />
                  Duration: {daysBetween(formData.from_date, formData.to_date)} day(s)
                </div>
              )}

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Submit request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
