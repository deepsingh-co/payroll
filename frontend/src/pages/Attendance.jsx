import { useState, useEffect } from 'react';
import { Clock, CheckCircle2, ArrowRightCircle, CalendarClock, Timer, Activity } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function Attendance() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const res = await api.get('/attendance/');
      setAttendance(res.data);
    } catch (err) {
      console.error(err);
      setStatusMessage('Unable to load attendance. Please try again.');
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    setStatusMessage('');
    setIsError(false);
    try {
      const res = await api.post('/attendance/checkin');
      setStatusMessage(res.data.message || 'Checked in successfully.');
      fetchAttendance();
    } catch (err) {
      setStatusMessage(err.response?.data?.error || 'Check-in failed');
      setIsError(true);
    }
  };

  const handleCheckOut = async () => {
    setStatusMessage('');
    setIsError(false);
    try {
      const res = await api.post('/attendance/checkout');
      setStatusMessage(res.data.message || 'Checked out successfully.');
      fetchAttendance();
    } catch (err) {
      setStatusMessage(err.response?.data?.error || 'Check-out failed');
      setIsError(true);
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const isCheckedInToday = attendance.some(r => r.date.split('T')[0] === today && r.check_in);

  const monthHours = attendance
    .filter(r => {
      const d = new Date(r.date);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((acc, r) => acc + (r.duration_hours || 0), 0);

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-eyebrow"><Clock size={13} /> Time tracking</div>
          <h1 className="page-title">Attendance</h1>
          <p className="page-subtitle">Track daily check-ins and working hours across the team.</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-success" onClick={handleCheckIn}>
            <Clock size={17} /> Check in
          </button>
          <button className="btn btn-secondary" onClick={handleCheckOut}>
            <ArrowRightCircle size={17} /> Check out
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className={`alert ${isError ? 'alert-error' : 'alert-success'}`}>
          {isError ? <Activity size={16} /> : <CheckCircle2 size={16} />}
          {statusMessage}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <p>Total Presence</p>
            <h3>{attendance.filter(r => r.status === 'present').length}<span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-muted)' }}> days</span></h3>
            <p style={{ marginTop: '0.25rem', fontSize: '0.72rem', textTransform: 'none', letterSpacing: 0 }}>All recorded attendance</p>
          </div>
          <div className="stat-icon"><CalendarClock size={20} /></div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>Check-ins Today</p>
            <h3>{attendance.filter(r => r.date.split('T')[0] === today && r.check_in).length}</h3>
            <p style={{ marginTop: '0.25rem', fontSize: '0.72rem', textTransform: 'none', letterSpacing: 0 }}>Team members checked in</p>
          </div>
          <div className="stat-icon" style={{ background: 'var(--success-bg)', color: 'var(--success-text)' }}><CheckCircle2 size={20} /></div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>Hours This Month</p>
            <h3>{monthHours.toFixed(1)}<span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-muted)' }}> hrs</span></h3>
            <p style={{ marginTop: '0.25rem', fontSize: '0.72rem', textTransform: 'none', letterSpacing: 0 }}>Logged working time</p>
          </div>
          <div className="stat-icon" style={{ background: 'var(--warning-bg)', color: 'var(--warning-text)' }}><Timer size={20} /></div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>Current Status</p>
            <h3 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.35rem' }}>
              {isCheckedInToday
                ? <><CheckCircle2 size={20} color="var(--success-text)" /> Active now</>
                : <><Clock size={20} color="var(--text-muted)" /> Not started</>}
            </h3>
            <p style={{ marginTop: '0.25rem', fontSize: '0.72rem', textTransform: 'none', letterSpacing: 0 }}>Today's check-in state</p>
          </div>
          <div className="stat-icon" style={{ background: 'var(--info-bg)', color: 'var(--info-text)' }}><Activity size={20} /></div>
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              {isAdmin && <th>Employee</th>}
              <th>Date</th>
              <th>Check-in</th>
              <th>Check-out</th>
              <th>Duration</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr><td colSpan={isAdmin ? 6 : 5}><div className="empty-state"><div className="spinner" /><p>Loading attendance records…</p></div></td></tr>
            ) : attendance.length === 0 ? (
              <tr><td colSpan={isAdmin ? 6 : 5}><div className="empty-state"><Clock size={32} /><h3>No attendance yet</h3><p>Check in to start recording your working day.</p></div></td></tr>
            ) : (
              attendance.map((item) => (
                <tr key={item.id} className="table-row-hover">
                  {isAdmin && (
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                        <div className="avatar avatar-sm">{item.employee_name?.charAt(0) || '?'}</div>
                        <span className="cell-title">{item.employee_name || 'N/A'}</span>
                      </div>
                    </td>
                  )}
                  <td>{new Date(item.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</td>
                  <td>
                    <span style={{ color: 'var(--success-text)', fontWeight: 600 }}>
                      {item.check_in ? new Date(item.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                    </span>
                  </td>
                  <td>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                      {item.check_out ? new Date(item.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700 }}>{item.duration_hours > 0 ? `${item.duration_hours.toFixed(2)}h` : '—'}</td>
                  <td>
                    <span className={`badge ${item.status === 'present' ? 'present' : 'absent'}`}>
                      <CheckCircle2 size={13} /> {item.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
