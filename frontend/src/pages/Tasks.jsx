import { useState, useEffect } from 'react';
import {
  CheckSquare, Plus, Clock, AlertCircle, CheckCircle2,
  Trash2, X, ShieldCheck, Eye, PlayCircle, UserCheck
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const STATUS_STYLES = {
  pending:        { className: 'pending',       label: 'Pending' },
  in_progress:    { className: 'in_progress',   label: 'In Progress' },
  pending_review: { className: 'pending',       label: 'Awaiting Review' },
  completed:      { className: 'completed',     label: 'Completed' },
};

const COMPLEXITY_LABEL = { 1: 'Low', 2: 'Medium', 3: 'High', 4: 'Critical' };

export default function Tasks() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [tasks, setTasks]           = useState([]);
  const [employees, setEmployees]   = useState([]);
  const [teams, setTeams]           = useState([]);
  const [currentEmp, setCurrentEmp] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [showModal, setShowModal]   = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [reviewModal, setReviewModal]   = useState(null);

  const [formData, setFormData] = useState({
    title: '', assigned_to: '', complexity_score: 1,
    estimated_hours: 1, deadline: ''
  });

  useEffect(() => {
    fetchInitialData();
  }, [user]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [tasksRes, empRes, teamsRes] = await Promise.all([
        api.get('/tasks/'),
        api.get('/employees/'),
        api.get('/teams/')
      ]);

      setTasks(tasksRes.data);
      setEmployees(empRes.data);
      setTeams(teamsRes.data);

      const mine = empRes.data.find(e => e.email === user?.email || e.user_id === user?.id);
      setCurrentEmp(mine);
    } catch (e) {
      console.error('Failed to fetch task data', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks/');
      setTasks(res.data);
    } catch (e) { console.error(e); }
  };

  const myTeams = teams.filter(t => t.leader_id === currentEmp?.id);
  const isLeader = myTeams.length > 0;
  const canAssign = isAdmin || isLeader;

  let assignableEmployees = [];
  if (isAdmin) {
    const leaderIds = new Set(teams.map(t => t.leader_id).filter(Boolean));
    assignableEmployees = employees.filter(e => leaderIds.has(e.id));
  } else if (isLeader) {
    const memberIds = new Set(myTeams.flatMap(t => t.member_ids || []));
    assignableEmployees = employees.filter(e => memberIds.has(e.id));
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tasks/', {
        ...formData,
        assigned_to: formData.assigned_to || null,
        complexity_score: parseInt(formData.complexity_score),
        estimated_hours: parseFloat(formData.estimated_hours),
      });
      setShowModal(false);
      setFormData({ title: '', assigned_to: '', complexity_score: 1, estimated_hours: 1, deadline: '' });
      fetchTasks();
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to create task');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/tasks/${id}`, { status });
      setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
      setReviewModal(null);
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to update task');
    }
  };

  const startTask = async (id) => {
    try {
      await api.put(`/tasks/${id}`, { status: 'in_progress' });
      setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'in_progress' } : t));
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to start task');
    }
  };

  const markForReview = async (id) => {
    if (!window.confirm('Submit this task for verification?')) return;
    await updateStatus(id, 'pending_review');
  };

  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (e) { alert(e.response?.data?.error || 'Failed to delete task'); }
  };

  const filtered = filterStatus === 'all' ? tasks : tasks.filter(t => t.status === filterStatus);

  const counts = {
    all:            tasks.length,
    pending:        tasks.filter(t => t.status === 'pending').length,
    in_progress:    tasks.filter(t => t.status === 'in_progress').length,
    pending_review: tasks.filter(t => t.status === 'pending_review').length,
    completed:      tasks.filter(t => t.status === 'completed').length,
  };

  const reviewTasks = tasks.filter(t => {
    if (t.status !== 'pending_review') return false;
    if (isAdmin) return true;
    return t.assigned_by === currentEmp?.id;
  });

  const statCards = [
    { key: 'all',            label: 'All Tasks',   icon: <CheckSquare size={20} />,  tone: undefined },
    { key: 'pending',        label: 'Pending',     icon: <Clock size={20} />,        tone: { background: 'var(--warning-bg)', color: 'var(--warning-text)' } },
    { key: 'in_progress',    label: 'In Progress', icon: <AlertCircle size={20} />,  tone: { background: 'var(--info-bg)', color: 'var(--info-text)' } },
    { key: 'pending_review', label: 'In Review',   icon: <Eye size={20} />,          tone: { background: 'var(--warning-bg)', color: 'var(--warning-text)' } },
    { key: 'completed',      label: 'Completed',   icon: <CheckCircle2 size={20} />, tone: { background: 'var(--success-bg)', color: 'var(--success-text)' } },
  ];

  return (
    <div style={{ paddingBottom: '2rem' }}>
      <div className="page-header">
        <div>
          <div className="page-eyebrow"><CheckSquare size={13} /> Delivery</div>
          <h1 className="page-title">Tasks workspace</h1>
          <p className="page-subtitle">
            {isAdmin ? 'Corporate oversight across every team and deliverable.' : 'Track your assignments and keep work moving.'}
          </p>
        </div>
        {canAssign && (
          <div className="page-actions">
            <button className="btn" onClick={() => setShowModal(true)}>
              <Plus size={17} /> Assign new task
            </button>
          </div>
        )}
      </div>

      {reviewTasks.length > 0 && (
        <div className="panel" style={{ marginBottom: '1.5rem', borderColor: 'rgba(245,158,11,0.35)', background: 'var(--warning-bg)' }}>
          <div className="panel-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.18)', color: 'var(--warning-text)' }}>
                <UserCheck size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--warning-text)' }}>{reviewTasks.length} pending verification request{reviewTasks.length !== 1 ? 's' : ''}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Action required: review submitted deliverables.</div>
              </div>
            </div>
            <button className="btn btn-warning btn-sm" onClick={() => setFilterStatus('pending_review')}>
              Review tasks
            </button>
          </div>
        </div>
      )}

      <div className="stats-grid">
        {statCards.map(card => (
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
            <div className="stat-icon" style={card.tone}>{card.icon}</div>
          </div>
        ))}
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Task details</th>
              <th>Assignee</th>
              <th>Verifier</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5"><div className="empty-state"><div className="spinner" /><p>Fetching tasks…</p></div></td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan="5"><div className="empty-state"><CheckSquare size={32} /><h3>No tasks in this view</h3><p>Try another status filter or create a new task.</p></div></td></tr>
            ) : (
              filtered.map(task => {
                const st = STATUS_STYLES[task.status] || STATUS_STYLES.pending;
                const isAssignedToMe = task.assigned_to === currentEmp?.id;
                const canVerify = isAdmin || (task.assigned_by === currentEmp?.id);

                return (
                  <tr key={task.id} style={{ background: task.status === 'pending_review' ? 'rgba(245,158,11,0.04)' : undefined }}>
                    <td>
                      <div className="cell-title">{task.title}</div>
                      <div className="cell-sub">
                        Complexity: {COMPLEXITY_LABEL[task.complexity_score]} · {task.estimated_hours}h estimated
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div className="avatar avatar-sm">{task.assignee_name?.charAt(0)}</div>
                        <span style={{ fontWeight: 600 }}>{task.assignee_name}</span>
                      </div>
                    </td>
                    <td className="text-muted">{task.assigner_name || 'Admin'}</td>
                    <td>
                      <span className={`badge ${st.className}`}>{st.label}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="table-actions">
                        {isAssignedToMe && task.status === 'pending' && (
                          <button className="action-btn" style={{ background: 'var(--primary)', color: '#fff' }} onClick={() => startTask(task.id)}>
                            <PlayCircle size={14} /> Start
                          </button>
                        )}
                        {isAssignedToMe && (task.status === 'in_progress' || task.status === 'pending') && (
                          <button className="action-btn" style={{ background: 'var(--secondary)', color: '#fff' }} onClick={() => markForReview(task.id)}>
                            <CheckCircle2 size={14} /> Mark done
                          </button>
                        )}
                        {canVerify && task.status === 'pending_review' && (
                          <button className="action-btn" style={{ background: 'var(--warning)', color: '#fff' }} onClick={() => setReviewModal(task)}>
                            <ShieldCheck size={14} /> Verify
                          </button>
                        )}
                        {(isAdmin || task.assigned_by === currentEmp?.id) && (
                          <button className="icon-btn danger" onClick={() => deleteTask(task.id)} aria-label="Delete task">
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {reviewModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setReviewModal(null); }}>
          <div className="modal-card" style={{ maxWidth: '460px' }}>
            <div className="modal-header">
              <h2 className="modal-title"><ShieldCheck size={19} /> Review deliverables</h2>
              <button className="modal-close" onClick={() => setReviewModal(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="modal-note">
              <strong>{reviewModal.title}</strong>
              <div style={{ marginTop: '0.3rem' }}>
                Assigned to {reviewModal.assignee_name} · Complexity: {COMPLEXITY_LABEL[reviewModal.complexity_score]}
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
              Verify the submitted deliverables. Approval will close the task and trigger bonus points. Rejection sends it back for revision.
            </p>

            <div style={{ display: 'flex', gap: '0.7rem' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => updateStatus(reviewModal.id, 'in_progress')}>
                Reject
              </button>
              <button className="btn btn-success" style={{ flex: 1 }} onClick={() => updateStatus(reviewModal.id, 'completed')}>
                <CheckCircle2 size={16} /> Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal-card" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2 className="modal-title"><Plus size={19} /> Assign work</h2>
              <button className="modal-close" onClick={() => setShowModal(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Task title</label>
                <input required className="form-input" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Assign to</label>
                <select required className="form-input" value={formData.assigned_to} onChange={e => setFormData({ ...formData, assigned_to: e.target.value })}>
                  <option value="">Select team member…</option>
                  {assignableEmployees.map(emp => <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>)}
                </select>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Complexity</label>
                  <select className="form-input" value={formData.complexity_score} onChange={e => setFormData({ ...formData, complexity_score: e.target.value })}>
                    <option value={1}>Low</option>
                    <option value={2}>Medium</option>
                    <option value={3}>High</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Estimated hours</label>
                  <input type="number" min="0.5" step="0.5" className="form-input" value={formData.estimated_hours} onChange={e => setFormData({ ...formData, estimated_hours: e.target.value })} />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn" type="submit">Deploy task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
