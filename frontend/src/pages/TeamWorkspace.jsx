import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Send, Plus, AlertCircle, CheckCircle2,
  MessageSquare, ClipboardList, X, Users
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const STATUS_STYLES = {
  pending:     { className: 'pending',     label: 'Pending' },
  in_progress: { className: 'in_progress', label: 'In Progress' },
  completed:   { className: 'completed',   label: 'Completed' },
};

const COMPLEXITY_LABEL = { 1: 'Low', 2: 'Medium', 3: 'High', 4: 'Critical' };

export default function TeamWorkspace() {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [team, setTeam]       = useState(null);
  const [myEmployee, setMyEmployee] = useState(null);
  const [tasks, setTasks]     = useState([]);
  const [messages, setMessages] = useState([]);
  const [issues, setIssues]   = useState([]);
  const [tab, setTab]         = useState('tasks'); // tasks | chat | issues

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', assigned_to: '', complexity_score: 1, estimated_hours: 1, deadline: '' });

  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueForm, setIssueForm] = useState({ title: '', description: '' });

  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef(null);

  const isLeader = team && myEmployee && team.leader_id === myEmployee.id;
  const canAssignTasks = isAdmin || isLeader;

  const fetchTasks    = async () => { try { const r = await api.get(`/teams/${teamId}/tasks`);    setTasks(r.data); } catch (e) { console.error(e); } };
  const fetchIssues   = async () => { try { const r = await api.get(`/teams/${teamId}/issues`);   setIssues(r.data); } catch (e) { console.error(e); } };

  useEffect(() => {
    let active = true;
    api.get('/teams/')
      .then(res => { if (active) setTeam(res.data.find(t => t.id === teamId) || null); })
      .catch(err => console.error(err));
    api.get('/employees/me')
      .then(res => { if (active) setMyEmployee(res.data); })
      .catch(() => {
        // Admins may not have an employee profile — that is expected.
      });
    return () => { active = false; };
  }, [teamId]);

  useEffect(() => {
    if (tab === 'tasks') {
      api.get(`/teams/${teamId}/tasks`).then(r => setTasks(r.data)).catch(err => console.error(err));
    }
    if (tab === 'chat') {
      const load = () => api.get(`/teams/${teamId}/messages`).then(r => setMessages(r.data)).catch(err => console.error(err));
      load();
      const iv = setInterval(load, 4000);
      return () => clearInterval(iv);
    }
    if (tab === 'issues') {
      api.get(`/teams/${teamId}/issues`).then(r => setIssues(r.data)).catch(err => console.error(err));
    }
  }, [tab, teamId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    try {
      const r = await api.post(`/teams/${teamId}/messages`, { content: chatInput });
      setMessages([...messages, r.data]);
      setChatInput('');
    } catch (err) { alert(err.response?.data?.error || 'Failed to send'); }
  };

  const createTask = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/teams/${teamId}/tasks`, {
        ...taskForm,
        complexity_score: parseInt(taskForm.complexity_score),
        estimated_hours: parseFloat(taskForm.estimated_hours)
      });
      setShowTaskModal(false);
      setTaskForm({ title: '', assigned_to: '', complexity_score: 1, estimated_hours: 1, deadline: '' });
      fetchTasks();
    } catch (err) { alert(err.response?.data?.error || 'Failed to create task'); }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      await api.put(`/teams/${teamId}/tasks/${taskId}/status`, { status });
      fetchTasks();
    } catch (err) { alert(err.response?.data?.error || 'Failed to update status'); }
  };

  const raiseIssue = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/teams/${teamId}/issues`, issueForm);
      setShowIssueModal(false);
      setIssueForm({ title: '', description: '' });
      fetchIssues();
    } catch (err) { alert(err.response?.data?.error || 'Failed to raise issue'); }
  };

  const resolveIssue = async (issueId, status) => {
    try {
      await api.put(`/teams/${teamId}/issues/${issueId}`, { status });
      fetchIssues();
    } catch (err) { alert(err.response?.data?.error || 'Failed to update issue'); }
  };

  const fmtTime = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' · ' + d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  if (!team) return (
    <div className="loading-state">
      <Users size={38} />
      <p>Loading team workspace…</p>
    </div>
  );

  return (
    <>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <button className="icon-btn" onClick={() => navigate('/teams')} aria-label="Back to teams">
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="page-eyebrow"><Users size={13} /> Team workspace</div>
            <h1 className="page-title" style={{ marginBottom: '0.1rem' }}>{team.name}</h1>
            <p className="page-subtitle" style={{ margin: 0 }}>
              {team.department} · Leader: <strong style={{ color: 'var(--text-main)' }}>{team.leader_name}</strong> · {team.member_count} member{team.member_count !== 1 && 's'}
            </p>
          </div>
        </div>
        <div className="page-actions">
          {canAssignTasks && tab === 'tasks' && (
            <button className="btn" onClick={() => setShowTaskModal(true)}>
              <Plus size={17} /> Assign task
            </button>
          )}
          {tab === 'issues' && (
            <button className="btn btn-warning" onClick={() => setShowIssueModal(true)}>
              <AlertCircle size={17} /> Raise issue
            </button>
          )}
        </div>
      </div>

      <div className="tabs-underline">
        {[
          { key: 'tasks',  label: 'Tasks',  icon: <ClipboardList size={16} /> },
          { key: 'chat',   label: 'Team Chat', icon: <MessageSquare size={16} /> },
          { key: 'issues', label: 'Issues', icon: <AlertCircle size={16} /> },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`tab-btn ${tab === t.key ? 'active' : ''}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'tasks' && (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Assigned to</th>
                <th>Complexity</th>
                <th>Est. hours</th>
                <th>Deadline</th>
                <th>Status</th>
                {(canAssignTasks || (myEmployee && tasks.some(t => t.assigned_to === myEmployee.id && t.status !== 'completed'))) && <th style={{ textAlign: 'right' }}>Action</th>}
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr><td colSpan="7"><div className="empty-state"><ClipboardList size={32} /><h3>No tasks yet</h3><p>Assign the first task to get this team moving.</p></div></td></tr>
              ) : tasks.map(task => {
                const st = STATUS_STYLES[task.status] || STATUS_STYLES.pending;
                const isMyTask = myEmployee && task.assigned_to === myEmployee.id;
                return (
                  <tr key={task.id}>
                    <td><div className="cell-title">{task.title}</div></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div className="avatar avatar-sm">{task.assignee_name?.charAt(0)}</div>
                        <span style={{ fontWeight: 600 }}>{task.assignee_name}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${task.complexity_score >= 3 ? 'rejected' : 'in_progress'}`}>
                        {COMPLEXITY_LABEL[task.complexity_score] || task.complexity_score}
                      </span>
                    </td>
                    <td>{task.estimated_hours}h</td>
                    <td className="text-muted">{task.deadline ? new Date(task.deadline).toLocaleDateString('en-IN') : '—'}</td>
                    <td>
                      <span className={`badge ${st.className}`}>{st.label}</span>
                    </td>
                    {(canAssignTasks || (myEmployee && tasks.some(t => t.assigned_to === myEmployee.id && t.status !== 'completed'))) && (
                      <td style={{ textAlign: 'right' }}>
                        {canAssignTasks ? (
                          <select
                            value={task.status}
                            onChange={e => updateTaskStatus(task.id, e.target.value)}
                            className="form-input"
                            style={{ width: 132, padding: '0.35rem 0.5rem', fontSize: '0.75rem' }}
                          >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                        ) : isMyTask && task.status !== 'completed' ? (
                          <button className="action-btn" style={{ background: 'var(--success-bg)', color: 'var(--success-text)' }} onClick={() => updateTaskStatus(task.id, 'completed')}>
                            <CheckCircle2 size={14} /> Mark done
                          </button>
                        ) : null}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'chat' && (
        <div className="chat-shell">
          <div className="chat-messages">
            {messages.length === 0 && (
              <div className="empty-state" style={{ margin: 'auto' }}>
                <MessageSquare size={32} />
                <p>No messages yet. Start the conversation!</p>
              </div>
            )}
            {messages.map(m => {
              const isMine = myEmployee && m.sender_id === myEmployee.id;
              return (
                <div key={m.id} className={`chat-message ${isMine ? 'mine' : ''}`}>
                  <div className="avatar avatar-sm">{m.sender_name?.charAt(0)}</div>
                  <div className="chat-bubble-wrap">
                    {!isMine && <div className="chat-sender">{m.sender_name}</div>}
                    <div className="chat-bubble">{m.content}</div>
                    <div className="chat-time">{fmtTime(m.created_at)}</div>
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>
          <form onSubmit={sendMessage} className="chat-input-bar">
            <input
              value={chatInput} onChange={e => setChatInput(e.target.value)}
              placeholder="Type a message…"
              className="form-input"
            />
            <button type="submit" className="btn" aria-label="Send message">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {tab === 'issues' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {issues.length === 0 && (
            <div className="panel">
              <div className="empty-state">
                <AlertCircle size={36} />
                <h3>No issues raised</h3>
                <p>Click "Raise issue" to flag a problem for the team.</p>
              </div>
            </div>
          )}
          {issues.map(issue => (
            <div key={issue.id} className="panel">
              <div className="panel-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{issue.title}</span>
                    <span className={`badge ${issue.status === 'resolved' ? 'resolved' : 'rejected'}`}>{issue.status}</span>
                  </div>
                  {issue.description && <p style={{ color: 'var(--text-muted)', fontSize: '0.83rem', marginBottom: '0.3rem' }}>{issue.description}</p>}
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-faint)' }}>
                    Raised by <strong style={{ color: 'var(--text-main)' }}>{issue.raised_by}</strong> · {fmtTime(issue.created_at)}
                  </div>
                </div>
                {canAssignTasks && issue.status === 'open' && (
                  <button className="action-btn" style={{ flexShrink: 0, background: 'var(--success-bg)', color: 'var(--success-text)' }} onClick={() => resolveIssue(issue.id, 'resolved')}>
                    <CheckCircle2 size={14} /> Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showTaskModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowTaskModal(false); }}>
          <div className="modal-card" style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h2 className="modal-title"><Plus size={19} /> Assign task</h2>
              <button className="modal-close" onClick={() => setShowTaskModal(false)} aria-label="Close"><X size={18} /></button>
            </div>
            <form onSubmit={createTask}>
              <div className="form-group">
                <label>Task title</label>
                <input required type="text" className="form-input" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Assign to (team member)</label>
                <select className="form-input" value={taskForm.assigned_to} onChange={e => setTaskForm({...taskForm, assigned_to: e.target.value})}>
                  <option value="">— Unassigned —</option>
                  {(team.members || []).map(m => <option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Complexity</label>
                  <select className="form-input" value={taskForm.complexity_score} onChange={e => setTaskForm({...taskForm, complexity_score: e.target.value})}>
                    <option value={1}>Low</option><option value={2}>Medium</option><option value={3}>High</option><option value={4}>Critical</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Estimated hours</label>
                  <input type="number" min="0.5" step="0.5" className="form-input" value={taskForm.estimated_hours} onChange={e => setTaskForm({...taskForm, estimated_hours: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>Deadline</label>
                <input type="datetime-local" className="form-input" value={taskForm.deadline} onChange={e => setTaskForm({...taskForm, deadline: e.target.value})} />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button type="submit" className="btn">Assign task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showIssueModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowIssueModal(false); }}>
          <div className="modal-card" style={{ maxWidth: '460px' }}>
            <div className="modal-header">
              <h2 className="modal-title"><AlertCircle size={19} /> Raise an issue</h2>
              <button className="modal-close" onClick={() => setShowIssueModal(false)} aria-label="Close"><X size={18} /></button>
            </div>
            <form onSubmit={raiseIssue}>
              <div className="form-group">
                <label>Issue title</label>
                <input required type="text" className="form-input" placeholder="Brief summary of the problem" value={issueForm.title} onChange={e => setIssueForm({...issueForm, title: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="form-input" rows={3} placeholder="Add more details…" value={issueForm.description} onChange={e => setIssueForm({...issueForm, description: e.target.value})} />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowIssueModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-warning">Submit issue</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
