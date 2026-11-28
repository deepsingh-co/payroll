import { useState, useEffect } from 'react';
import {
  CreditCard, Download, X, TrendingUp, Zap,
  CheckCircle, AlertCircle, Loader, Mail,
  ArrowRight, RefreshCw, ChevronDown, ChevronUp, Calendar,
  DollarSign, Users, Activity, ClipboardList, Building2, UserRound, Globe2
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

/* ─── tiny helpers ─────────────────────────────────────────────────────── */
const fmt = (n) =>
  `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const fmtDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
};

const STEP_ICONS = {
  'Initiated':              <Zap size={13} />,
  'Gathering Employees':    <Users size={13} />,
  'Calculating Salaries':   <DollarSign size={13} />,
  'Processing Payments':    <CreditCard size={13} />,
  'Sending Notifications':  <Mail size={13} />,
  'Completed':              <CheckCircle size={13} />,
  'Error':                  <AlertCircle size={13} />,
};

const STEP_STATUS = {
  done:        { bg: 'var(--success-bg)',       c: 'var(--success-text)', border: 'var(--success-text)' },
  in_progress: { bg: 'var(--info-bg)',          c: 'var(--info-text)',    border: 'var(--info-text)' },
  failed:      { bg: 'var(--danger-bg)',        c: 'var(--danger)',       border: 'var(--danger)' },
  pending:     { bg: 'var(--surface-secondary)', c: 'var(--text-faint)',  border: 'var(--border-strong)' },
};

const TXN_BADGE = {
  completed:   { className: 'completed',  label: 'Completed' },
  failed:      { className: 'failed',     label: 'Failed' },
  processing:  { className: 'processing', label: 'Processing' },
  notifying:   { className: 'pending',    label: 'Notifying' },
  calculating: { className: 'info',       label: 'Calculating' },
  pending:     { className: 'neutral',    label: 'Pending' },
};

const TXN_PROGRESS = {
  completed: '100%', failed: '100%', notifying: '80%',
  processing: '60%', calculating: '40%',
};

/* ─── TransactionFlowCard ───────────────────────────────────────────────── */
function TransactionFlowCard({ txn }) {
  const [expanded, setExpanded] = useState(false);
  const badge = TXN_BADGE[txn.status] || TXN_BADGE.pending;
  const isAuto = txn.triggered_by === 'auto';

  return (
    <div className="txn-card">
      <div
        className="txn-header"
        onClick={() => setExpanded(x => !x)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setExpanded(x => !x); }}
      >
        <div className="txn-identity">
          <div className={`txn-icon ${isAuto ? 'auto' : 'manual'}`}>
            {isAuto ? <Zap size={18} /> : <CreditCard size={18} />}
          </div>
          <div>
            <div className="txn-title">
              Payroll — {txn.month}
              <span className="badge neutral" style={{ fontSize: '0.64rem', padding: '0.15rem 0.5rem' }}>
                {isAuto ? 'Auto' : 'Manual'}
              </span>
            </div>
            <div className="txn-sub">
              {fmtDate(txn.created_at)} · {txn.total_employees} employee(s) · {fmt(txn.total_amount)}
            </div>
          </div>
        </div>

        <div className="txn-right">
          <span className={`badge ${badge.className}`}>{badge.label}</span>
          {expanded ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
        </div>
      </div>

      {expanded && (
        <div className="txn-body">
          <div className="txn-progress">
            <div
              className="txn-progress-fill"
              style={{
                width: TXN_PROGRESS[txn.status] || '10%',
                background: txn.status === 'failed'
                  ? 'linear-gradient(90deg, #EF4444, #F87171)'
                  : 'linear-gradient(90deg, #6366F1, #10B981)',
              }}
            />
          </div>

          <div>
            {(txn.steps || []).map((step, i) => {
              const sc = STEP_STATUS[step.status] || STEP_STATUS.pending;
              const isLast = i === txn.steps.length - 1;
              return (
                <div className="txn-step" key={i}>
                  <div className="txn-step-rail">
                    <div
                      className="txn-step-dot"
                      style={{ background: sc.bg, borderColor: sc.border, color: sc.c }}
                    >
                      {step.status === 'in_progress'
                        ? <Loader size={12} className="animate-spin" />
                        : (STEP_ICONS[step.step] || <Activity size={12} />)
                      }
                    </div>
                    {!isLast && (
                      <div
                        className="txn-step-line"
                        style={{ background: `linear-gradient(${sc.border}, var(--border))` }}
                      />
                    )}
                  </div>
                  <div className="txn-step-content">
                    <div className="txn-step-top">
                      <span className="txn-step-name" style={{ color: sc.c }}>{step.step}</span>
                      <span className="txn-step-time">
                        {step.timestamp ? new Date(step.timestamp).toLocaleTimeString('en-IN') : ''}
                      </span>
                    </div>
                    {step.detail && <div className="txn-step-detail">{step.detail}</div>}
                  </div>
                </div>
              );
            })}
          </div>

          {txn.status === 'completed' && (
            <div className="txn-summary">
              <span><strong>Paid:</strong> {fmt(txn.total_amount)}</span>
              <span><strong>Employees:</strong> {txn.total_employees}</span>
              <span><strong>Completed:</strong> {fmtDate(txn.completed_at)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Main Payroll Page ─────────────────────────────────────────────────── */
export default function Payroll() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [payrolls, setPayrolls]     = useState([]);
  const [employees, setEmployees]   = useState([]);
  const [transactions, setTxns]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [txnLoading, setTxnLoading] = useState(false);
  const [activeTab, setActiveTab]   = useState('history');
  const [showPayModal, setShowPayModal] = useState(false);
  const [payTarget, setPayTarget]   = useState({ type: 'all', value: '', month: '' });
  const [filterMonth, setFilterMonth] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchPayrolls();
    if (isAdmin) {
      fetchEmployees();
      fetchTransactions();
    }
  }, []);

  const fetchPayrolls = async () => {
    try {
      const res = await api.get('/payroll/');
      setPayrolls(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/employees/');
      setEmployees(res.data);
    } catch (e) { console.error(e); }
  };

  const fetchTransactions = async () => {
    setTxnLoading(true);
    try {
      const res = await api.get('/payroll/transactions');
      setTxns(res.data);
    } catch (e) { console.error(e); }
    finally { setTxnLoading(false); }
  };

  const handleGenerateAll = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const payload = { month: payTarget.month };
      if (payTarget.type === 'branch')   payload.department  = payTarget.value;
      if (payTarget.type === 'employee') {
        payload.employee_id  = payTarget.value;
        payload.bonus        = payTarget.bonus      ? parseFloat(payTarget.bonus)      : 0;
        payload.deductions   = payTarget.deductions ? parseFloat(payTarget.deductions)  : 0;
      }
      const res = await api.post('/payroll/generate_all', payload);
      setPayrolls(prev => [...res.data.payrolls, ...prev]);
      setShowPayModal(false);
      await fetchTransactions();
      setActiveTab('transactions');
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to auto-generate payrolls');
    } finally {
      setProcessing(false);
    }
  };

  const months   = [...new Set(payrolls.map(p => p.month))].sort((a, b) => b.localeCompare(a));
  const filtered = filterMonth ? payrolls.filter(p => p.month === filterMonth) : payrolls;

  const totalNet   = filtered.reduce((s, p) => s + (p.net_salary   || 0), 0);
  const totalGross = filtered.reduce((s, p) => s + (p.basic_salary || 0) + (p.bonus || 0) + (p.overtime_pay || 0), 0);
  const totalTax   = filtered.reduce((s, p) => s + (p.tax || 0) + (p.deductions || 0), 0);

  const now       = new Date();
  const lastDay   = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const daysLeft  = Math.ceil((lastDay - now) / 86400000);

  const payModalTitle = payTarget.type === 'branch'
    ? <><Building2 size={19} /> Pay selected branch</>
    : payTarget.type === 'employee'
      ? <><UserRound size={19} /> Pay employee</>
      : <><Globe2 size={19} /> Pay all employees</>;

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-eyebrow"><CreditCard size={13} /> Compensation</div>
          <h1 className="page-title">Payroll</h1>
          <p className="page-subtitle">Manage salaries, transaction flows and automated payment schedules.</p>
        </div>
        {isAdmin && (
          <div className="page-actions">
            <button
              className="btn btn-secondary"
              onClick={() => { setPayTarget({ type: 'branch', value: '', month: '' }); setShowPayModal(true); }}
            >
              <Building2 size={16} /> Pay by branch
            </button>
            <button
              className="btn"
              onClick={() => { setPayTarget({ type: 'all', value: '', month: '' }); setShowPayModal(true); }}
            >
              <CreditCard size={16} /> Pay all employees
            </button>
          </div>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <p>Total Net Payout</p>
            <h3 className="stat-value">{fmt(totalNet)}</h3>
          </div>
          <div className="stat-icon" style={{ background: 'var(--success-bg)', color: 'var(--success-text)' }}>
            <CreditCard size={20} />
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <p>Total Gross</p>
            <h3 className="stat-value">{fmt(totalGross)}</h3>
          </div>
          <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
            <TrendingUp size={20} />
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <p>Tax &amp; Deductions</p>
            <h3 className="stat-value">{fmt(totalTax)}</h3>
          </div>
          <div className="stat-icon" style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}>
            <Download size={20} />
          </div>
        </div>

        {isAdmin && (
          <div className="stat-card" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.12))', borderColor: 'rgba(99,102,241,0.3)' }}>
            <div className="stat-info">
              <p>Next Auto-Pay</p>
              <h3 className="stat-value" style={{ color: 'var(--primary)' }}>
                {lastDay.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </h3>
              <p style={{ fontSize: '0.72rem', color: 'var(--primary)', marginTop: 2, textTransform: 'none', letterSpacing: 0 }}>
                {daysLeft === 0 ? 'Runs tonight at 23:00 UTC' : `in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}`}
              </p>
            </div>
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.16)', color: 'var(--primary)' }}>
              <Zap size={20} />
            </div>
          </div>
        )}
      </div>

      {isAdmin && (
        <div className="tabs">
          <button className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
            <ClipboardList size={15} /> Payroll history
          </button>
          <button className={`tab-btn ${activeTab === 'transactions' ? 'active' : ''}`} onClick={() => { setActiveTab('transactions'); fetchTransactions(); }}>
            <Zap size={15} /> Transaction flow
            {transactions.length > 0 && (
              <span className="nav-item-badge" style={{ background: activeTab === 'transactions' ? 'rgba(255,255,255,0.24)' : 'var(--primary-soft)', color: activeTab === 'transactions' ? '#fff' : 'var(--primary)' }}>
                {transactions.length}
              </span>
            )}
          </button>
          {activeTab === 'transactions' && (
            <button className="btn-icon" onClick={fetchTransactions} title="Refresh transactions" aria-label="Refresh transactions">
              <RefreshCw size={15} className={txnLoading ? 'animate-spin' : ''} />
            </button>
          )}
        </div>
      )}

      {activeTab === 'transactions' && isAdmin && (
        <>
          <div className="panel" style={{ marginBottom: '1.5rem', background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(16,185,129,0.06))', borderColor: 'rgba(99,102,241,0.2)' }}>
            <div className="panel-body" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Zap size={17} color="var(--primary)" />
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--primary)' }}>Auto-payroll flow</span>
              </div>
              {[
                ['1', 'Month end detected', 'var(--primary)'],
                ['2', 'Salaries calculated', 'var(--info)'],
                ['3', 'Payments processed', 'var(--secondary)'],
                ['4', 'Emails sent', 'var(--warning)'],
                ['5', 'Completed', 'var(--secondary)'],
              ].map(([num, label, color], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{
                    width: 24, height: 24, borderRadius: '50%', background: color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7rem', fontWeight: 800, color: '#fff', flexShrink: 0
                  }}>{num}</span>
                  <span style={{ fontSize: '0.77rem', fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap' }}>{label}</span>
                  {i < 4 && <ArrowRight size={13} color="var(--text-faint)" />}
                </div>
              ))}
            </div>
          </div>

          {txnLoading ? (
            <div className="loading-state"><div className="spinner" /><p>Loading transactions…</p></div>
          ) : transactions.length === 0 ? (
            <div className="panel">
              <div className="empty-state">
                <Activity size={38} />
                <h3>No transactions yet</h3>
                <p>Run a payroll to see the automated flow appear here.</p>
              </div>
            </div>
          ) : (
            transactions.map(t => <TransactionFlowCard key={t.id} txn={t} />)
          )}
        </>
      )}

      {(activeTab === 'history' || !isAdmin) && (
        <>
          {isAdmin && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
                <div>
                  <h2 className="section-title" style={{ marginBottom: 0 }}>Process payments</h2>
                  <p className="section-subtitle">Run payroll for an individual employee.</p>
                </div>
              </div>
              <div className="table-container" style={{ marginBottom: '2rem' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Department</th>
                      <th>Base salary / yr</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map(emp => (
                      <tr key={emp.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                            <div className="avatar avatar-sm">{emp.name?.charAt(0)}</div>
                            <div>
                              <div className="cell-title">{emp.name}</div>
                              <div className="cell-sub">{emp.email || `ID #${emp.id}`}</div>
                            </div>
                          </div>
                        </td>
                        <td>{emp.department}</td>
                        <td>{fmt(emp.salary)}</td>
                        <td><span className={`badge ${emp.status === 'active' ? 'active' : 'inactive'}`}>{emp.status}</span></td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            className="action-btn"
                            style={{ background: 'var(--success-bg)', color: 'var(--success-text)' }}
                            onClick={() => { setPayTarget({ type: 'employee', value: emp.id, month: '' }); setShowPayModal(true); }}
                          >
                            <CreditCard size={13} /> Pay
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {months.length > 0 && (
            <div className="month-filter">
              <Calendar size={15} color="var(--text-muted)" />
              <button className={`month-chip ${!filterMonth ? 'active' : ''}`} onClick={() => setFilterMonth('')}>
                All months
              </button>
              {months.map(m => (
                <button key={m} className={`month-chip ${filterMonth === m ? 'active' : ''}`} onClick={() => setFilterMonth(m)}>
                  {m}
                </button>
              ))}
            </div>
          )}

          <h2 className="section-title">Payroll history</h2>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  {isAdmin && <th>Employee</th>}
                  <th>Month</th>
                  <th>Basic salary</th>
                  <th>Bonus</th>
                  <th>Overtime</th>
                  <th>Tax</th>
                  <th>Deductions</th>
                  <th style={{ color: 'var(--success-text)' }}>Net salary</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="8"><div className="empty-state"><div className="spinner" /><p>Loading payroll…</p></div></td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan="8"><div className="empty-state"><CreditCard size={32} /><h3>No payroll records</h3><p>Payroll runs will appear here once processed.</p></div></td></tr>
                ) : filtered.map(p => (
                  <tr key={p.id}>
                    {isAdmin && (
                      <td>
                        <div className="cell-title">{p.employee_name}</div>
                        <div className="cell-sub">#{p.employee_id?.slice(-6)}</div>
                      </td>
                    )}
                    <td><span className="badge neutral">{p.month}</span></td>
                    <td>{fmt(p.basic_salary)}</td>
                    <td style={{ color: 'var(--success-text)' }}>+{fmt(p.bonus)}</td>
                    <td style={{ color: 'var(--success-text)' }}>+{fmt(p.overtime_pay)}</td>
                    <td style={{ color: 'var(--danger)' }}>−{fmt(p.tax)}</td>
                    <td style={{ color: 'var(--danger)' }}>−{fmt(p.deductions)}</td>
                    <td style={{ fontWeight: 700, color: 'var(--success-text)' }}>{fmt(p.net_salary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showPayModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowPayModal(false); }}>
          <div className="modal-card" style={{ maxWidth: '540px' }}>
            <div className="modal-header">
              <h2 className="modal-title">{payModalTitle}</h2>
              <button className="modal-close" onClick={() => setShowPayModal(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleGenerateAll}>
              {payTarget.type === 'branch' && (
                <div className="form-group">
                  <label>Select branch / department</label>
                  <select required className="form-input" value={payTarget.value}
                    onChange={e => setPayTarget({ ...payTarget, value: e.target.value })}>
                    <option value="">— Select —</option>
                    {[...new Set(employees.map(e => e.department).filter(Boolean))].map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label>Target month</label>
                <input required type="month" className="form-input" value={payTarget.month}
                  onChange={e => setPayTarget({ ...payTarget, month: e.target.value })} />
              </div>

              {payTarget.type === 'employee' && (
                <div className="form-grid">
                  <div className="form-group">
                    <label>Additional bonus (₹)</label>
                    <input type="number" min="0" step="0.01" className="form-input"
                      value={payTarget.bonus || ''}
                      onChange={e => setPayTarget({ ...payTarget, bonus: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Extra deductions (₹)</label>
                    <input type="number" min="0" step="0.01" className="form-input"
                      value={payTarget.deductions || ''}
                      onChange={e => setPayTarget({ ...payTarget, deductions: e.target.value })} />
                  </div>
                </div>
              )}

              <div className="modal-note">
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.4rem' }}>
                  Auto-calculation includes
                </div>
                <ul style={{ listStyle: 'none', display: 'grid', gap: '0.3rem', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  {[
                    'Basic salary (annual ÷ 12)',
                    'Overtime (hours > 12/day × 1.5× hourly rate)',
                    'Task completion bonus (₹500 per completed task)',
                    'Tax auto-deducted at 10% of basic salary',
                    'Email notification sent to each employee',
                  ].map(item => (
                    <li key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <CheckCircle size={13} color="var(--success-text)" /> {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPayModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-success" disabled={processing}>
                  {processing
                    ? <><Loader size={16} className="animate-spin" /> Processing…</>
                    : <><CreditCard size={16} /> Process &amp; send payment</>
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
