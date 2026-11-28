import { useState, useEffect } from 'react';
import {
  Users, Plus, Trash2, UserPlus, X, Briefcase, ExternalLink,
  UserCog, MessageSquare, Send
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const DEPT_COLORS = {
  Engineering: '#6366F1', Marketing: '#F59E0B', Sales: '#10B981',
  HR: '#EC4899', Finance: '#14B8A6', Design: '#8B5CF6'
};

export default function Teams() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const navigate = useNavigate();

  const [teams, setTeams]         = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showTeamModal, setShowTeamModal]       = useState(false);
  const [showMemberModal, setShowMemberModal]   = useState(null);
  const [showLeaderModal, setShowLeaderModal]   = useState(null);
  const [leaderForm, setLeaderForm]             = useState({ leader_id: '' });

  const [showLeaderChat, setShowLeaderChat]     = useState(false);
  const [leaderMessages, setLeaderMessages]     = useState([]);
  const [leaderChatInput, setLeaderChatInput]   = useState('');

  const [teamForm, setTeamForm] = useState({ name: '', department: '', leader_id: '' });
  const [memberForm, setMemberForm] = useState({ employee_id: '' });

  useEffect(() => {
    fetchTeams();
    if (isAdmin) fetchEmployees();
  }, []);

  useEffect(() => {
    let interval;
    if (showLeaderChat) {
      fetchLeaderMessages();
      interval = setInterval(fetchLeaderMessages, 5000);
    }
    return () => clearInterval(interval);
  }, [showLeaderChat]);

  const fetchTeams = async () => {
    try {
      const res = await api.get('/teams/');
      setTeams(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/employees/');
      setEmployees(res.data);
    } catch (e) { console.error(e); }
  };

  const createTeam = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/teams/', {
        ...teamForm,
        leader_id: teamForm.leader_id || null
      });
      setTeams([res.data, ...teams]);
      setShowTeamModal(false);
      setTeamForm({ name: '', department: '', leader_id: '' });
      fetchTeams();
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to create team');
    }
  };

  const deleteTeam = async (id) => {
    if (!confirm('Delete this team and all its memberships?')) return;
    try {
      await api.delete(`/teams/${id}`);
      setTeams(teams.filter(t => t.id !== id));
    } catch (e) { alert(e.response?.data?.error || 'Failed to delete team'); }
  };

  const addMember = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/teams/${showMemberModal}/members`, {
        employee_id: memberForm.employee_id
      });
      setShowMemberModal(null);
      setMemberForm({ employee_id: '' });
      fetchTeams();
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to add member');
    }
  };

  const changeLeader = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/teams/${showLeaderModal}/leader`, { leader_id: leaderForm.leader_id });
      setShowLeaderModal(null);
      setLeaderForm({ leader_id: '' });
      fetchTeams();
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to change leader');
    }
  };

  const fetchLeaderMessages = async () => {
    try {
      const res = await api.get('/leaders_chat/messages');
      setLeaderMessages(res.data);
    } catch (e) { console.error('Leader chat fetch error', e); }
  };

  const sendLeaderMessage = async (e) => {
    e.preventDefault();
    if (!leaderChatInput.trim()) return;
    try {
      const res = await api.post('/leaders_chat/messages', { content: leaderChatInput });
      setLeaderMessages([...leaderMessages, res.data]);
      setLeaderChatInput('');
    } catch { alert('Failed to send message'); }
  };

  const removeMember = async (teamId, empId) => {
    try {
      await api.delete(`/teams/${teamId}/members/${empId}`);
      fetchTeams();
    } catch { alert('Failed to remove member'); }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-eyebrow"><Users size={13} /> Organisation</div>
          <h1 className="page-title">Teams</h1>
          <p className="page-subtitle">Manage team structures, leaders and member assignments.</p>
        </div>
        <div className="page-actions">
          {isAdmin && (
            <button className="btn" onClick={() => setShowTeamModal(true)}>
              <Plus size={17} /> Create team
            </button>
          )}
          {(isAdmin || teams.some(t => t.is_leader)) && (
            <button className="btn btn-secondary" onClick={() => setShowLeaderChat(!showLeaderChat)}>
              <MessageSquare size={17} />
              {showLeaderChat ? 'Hide leaders chat' : 'Leaders chat'}
            </button>
          )}
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info"><p>Total Teams</p><h3>{teams.length}</h3><p style={{ marginTop: '0.25rem', fontSize: '0.72rem', textTransform: 'none', letterSpacing: 0 }}>Across all departments</p></div>
          <div className="stat-icon"><Briefcase size={20} /></div>
        </div>
        <div className="stat-card">
          <div className="stat-info"><p>Total Members</p><h3>{teams.reduce((s, t) => s + (t.member_count || 0), 0)}</h3><p style={{ marginTop: '0.25rem', fontSize: '0.72rem', textTransform: 'none', letterSpacing: 0 }}>Active team placements</p></div>
          <div className="stat-icon" style={{ background: 'var(--success-bg)', color: 'var(--success-text)' }}><Users size={20} /></div>
        </div>
        <div className="stat-card">
          <div className="stat-info"><p>Departments</p><h3>{new Set(teams.map(t => t.department).filter(Boolean)).size}</h3><p style={{ marginTop: '0.25rem', fontSize: '0.72rem', textTransform: 'none', letterSpacing: 0 }}>Represented in teams</p></div>
          <div className="stat-icon" style={{ background: 'var(--warning-bg)', color: 'var(--warning-text)' }}><Briefcase size={20} /></div>
        </div>
        <div className="stat-card">
          <div className="stat-info"><p>Avg Team Size</p><h3>{teams.length ? (teams.reduce((s, t) => s + t.member_count, 0) / teams.length).toFixed(1) : 0}</h3><p style={{ marginTop: '0.25rem', fontSize: '0.72rem', textTransform: 'none', letterSpacing: 0 }}>Members per team</p></div>
          <div className="stat-icon" style={{ background: 'rgba(236,72,153,0.12)', color: '#EC4899' }}><Users size={20} /></div>
        </div>
      </div>

      {loading && <div className="loading-state"><div className="spinner" /><p>Loading teams…</p></div>}

      {!loading && teams.length === 0 && (
        <div className="panel">
          <div className="empty-state">
            <Briefcase size={38} />
            <h3>No teams created yet</h3>
            <p>Create your first team to start assigning work and tracking performance.</p>
            {isAdmin && (
              <button className="btn" style={{ marginTop: '0.5rem' }} onClick={() => setShowTeamModal(true)}>
                <Plus size={16} /> Create team
              </button>
            )}
          </div>
        </div>
      )}

      <div className="teams-layout">
        <div className="teams-grid">
          {teams.map(team => {
            const deptColor = DEPT_COLORS[team.department] || '#6366F1';
            return (
              <div key={team.id} className="team-card">
                <div className="team-card-header">
                  <div>
                    <h3 className="team-name">{team.name}</h3>
                    {team.department && (
                      <span
                        className="badge"
                        style={{ marginTop: '0.35rem', backgroundColor: `${deptColor}20`, color: deptColor }}
                      >
                        {team.department}
                      </span>
                    )}
                  </div>
                  {isAdmin && (
                    <div className="team-actions">
                      <button className="icon-btn success" onClick={() => navigate(`/teams/${team.id}`)} title="Open workspace" aria-label="Open workspace">
                        <ExternalLink size={15} />
                      </button>
                      <button className="icon-btn" onClick={() => setShowMemberModal(team.id)} title="Add member" aria-label="Add member">
                        <UserPlus size={15} />
                      </button>
                      <button className="icon-btn warning" onClick={() => { setShowLeaderModal(team.id); setLeaderForm({ leader_id: team.leader_id || '' }); }} title="Change leader" aria-label="Change leader">
                        <UserCog size={15} />
                      </button>
                      <button className="icon-btn danger" onClick={() => deleteTeam(team.id)} title="Delete team" aria-label="Delete team">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>

                <div className="team-leader">
                  Leader: <strong>{team.leader_name || 'Not assigned'}</strong>
                </div>

                <button className="team-open-btn" onClick={() => navigate(`/teams/${team.id}`)}>
                  <ExternalLink size={14} /> Open team workspace
                </button>

                <div className="team-members">
                  <div className="team-members-label">Members ({team.member_count})</div>
                  {team.members && team.members.length > 0 ? (
                    <div className="member-list">
                      {team.members.map(m => (
                        <div key={m.id} className="member-chip">
                          <div className="member-info">
                            <div className="avatar avatar-sm">{m.name?.charAt(0)}</div>
                            <div>
                              <div className="member-name">{m.name}</div>
                              <div className="member-role">{m.role}</div>
                            </div>
                          </div>
                          {isAdmin && (
                            <button className="btn-icon" onClick={() => removeMember(team.id, m.id)} aria-label={`Remove ${m.name}`}>
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No members yet.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {showLeaderChat && (
          <div className="chat-side-panel">
            <div className="chat-side-header">
              <h3><MessageSquare size={16} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />Leaders' hub</h3>
              <button className="modal-close" onClick={() => setShowLeaderChat(false)} aria-label="Close chat">
                <X size={16} />
              </button>
            </div>
            <div className="chat-side-messages">
              {leaderMessages.length === 0 && (
                <div className="empty-state" style={{ padding: '1.5rem 0' }}>
                  <MessageSquare size={28} />
                  <p>No messages yet. Start the conversation.</p>
                </div>
              )}
              {leaderMessages.map(msg => {
                const isMine = msg.sender_id === user?.id;
                return (
                  <div key={msg.id} className={`chat-message ${isMine ? 'mine' : ''}`}>
                    <div className="chat-bubble-wrap">
                      {!isMine && <div className="chat-sender">{msg.sender_name}</div>}
                      <div className="chat-bubble">{msg.content}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <form onSubmit={sendLeaderMessage} className="chat-input-bar">
              <input
                type="text"
                className="form-input"
                placeholder="Message other leaders…"
                value={leaderChatInput}
                onChange={(e) => setLeaderChatInput(e.target.value)}
              />
              <button type="submit" className="btn" aria-label="Send message">
                <Send size={16} />
              </button>
            </form>
          </div>
        )}
      </div>

      {showTeamModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowTeamModal(false); }}>
          <div className="modal-card" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h2 className="modal-title"><Plus size={19} /> Create team</h2>
              <button className="modal-close" onClick={() => setShowTeamModal(false)} aria-label="Close"><X size={18} /></button>
            </div>
            <form onSubmit={createTeam}>
              <div className="form-group">
                <label>Team name</label>
                <input required type="text" className="form-input" placeholder="e.g. Frontend Squad" value={teamForm.name} onChange={e => setTeamForm({...teamForm, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Department</label>
                <select className="form-input" value={teamForm.department} onChange={e => setTeamForm({...teamForm, department: e.target.value})}>
                  <option value="">Select department</option>
                  {Object.keys(DEPT_COLORS).map(d => <option key={d} value={d}>{d}</option>)}
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Team lead</label>
                <select className="form-input" value={teamForm.leader_id} onChange={e => setTeamForm({...teamForm, leader_id: e.target.value})}>
                  <option value="">— No lead —</option>
                  {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>)}
                </select>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowTeamModal(false)}>Cancel</button>
                <button type="submit" className="btn">Create team</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showMemberModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowMemberModal(null); }}>
          <div className="modal-card" style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h2 className="modal-title"><UserPlus size={19} /> Add team member</h2>
              <button className="modal-close" onClick={() => setShowMemberModal(null)} aria-label="Close"><X size={18} /></button>
            </div>
            <form onSubmit={addMember}>
              <div className="form-group">
                <label>Select employee</label>
                <select required className="form-input" value={memberForm.employee_id} onChange={e => setMemberForm({employee_id: e.target.value})}>
                  <option value="">Choose employee</option>
                  {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name} — {emp.role}</option>)}
                </select>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowMemberModal(null)}>Cancel</button>
                <button type="submit" className="btn">Add member</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showLeaderModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowLeaderModal(null); }}>
          <div className="modal-card" style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h2 className="modal-title"><UserCog size={19} /> Change team leader</h2>
              <button className="modal-close" onClick={() => setShowLeaderModal(null)} aria-label="Close"><X size={18} /></button>
            </div>
            <form onSubmit={changeLeader}>
              <div className="form-group">
                <label>Select new team leader</label>
                <select required className="form-input" value={leaderForm.leader_id} onChange={e => setLeaderForm({ leader_id: e.target.value })}>
                  <option value="">— Choose employee —</option>
                  {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name} — {emp.role}</option>)}
                </select>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: 1.6 }}>
                The selected person will become the new team leader and will be added to the team automatically if needed.
              </p>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowLeaderModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-warning">Change leader</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
