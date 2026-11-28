import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Users, CreditCard, Calendar, Briefcase, CheckSquare, TrendingUp,
  Clock, CheckCircle2, ArrowUpRight, Plus, UserCheck, Sparkles, Inbox
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function StatCard({ label, value, icon, tone = 'primary', sub }) {
  return (
    <div className="stat-card">
      <div className="stat-info">
        <p>{label}</p>
        <h3>{value}</h3>
        {sub && <p style={{ marginTop: '0.25rem', fontSize: '0.72rem', textTransform: 'none', letterSpacing: 0 }}>{sub}</p>}
      </div>
      <div className="stat-icon" style={tone === 'success' ? { background: 'var(--success-bg)', color: 'var(--success-text)' } : tone === 'warning' ? { background: 'var(--warning-bg)', color: 'var(--warning-text)' } : tone === 'danger' ? { background: 'var(--danger-bg)', color: 'var(--danger)' } : undefined}>
        {icon}
      </div>
    </div>
  );
}

const TASK_STATUS = {
  pending:     { label: 'Pending',     className: 'pending' },
  in_progress: { label: 'In Progress', className: 'in_progress' },
  completed:   { label: 'Completed',   className: 'completed' },
};

const LEAVE_STATUS = {
  pending:  { label: 'Pending',  className: 'pending' },
  approved: { label: 'Approved', className: 'approved' },
  rejected: { label: 'Rejected', className: 'rejected' },
};

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [stats, setStats] = useState({
    employees: 0, teams: 0, pendingLeaves: 0, totalPayroll: 0,
    tasksDone: 0, tasksInProgress: 0, tasksPending: 0,
    recentLeaves: [], recentTasks: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const results = await Promise.allSettled([
          api.get('/employees/'),
          api.get('/teams/'),
          api.get('/leaves/'),
          api.get('/payroll/'),
          api.get('/tasks/'),
        ]);
        const [empRes, teamRes, leaveRes, payrollRes, taskRes] = results;

        const employees  = empRes.value?.data  || [];
        const teams      = teamRes.value?.data  || [];
        const leaves     = leaveRes.value?.data || [];
        const payrolls   = payrollRes.value?.data || [];
        const tasks      = taskRes.value?.data  || [];

        const currentMonth = new Date().toISOString().slice(0, 7);
        const monthPayrolls = payrolls.filter(p => p.month === currentMonth);
        const totalPayroll  = monthPayrolls.reduce((s, p) => s + (p.net_salary || 0), 0);

        setStats({
          employees:   employees.length,
          teams:       teams.length,
          pendingLeaves: leaves.filter(l => l.status === 'pending').length,
          totalPayroll,
          tasksDone:      tasks.filter(t => t.status === 'completed').length,
          tasksInProgress: tasks.filter(t => t.status === 'in_progress').length,
          tasksPending:   tasks.filter(t => t.status === 'pending').length,
          recentLeaves: leaves.slice(-5).reverse(),
          recentTasks:  tasks.slice(-5).reverse(),
        });
      } catch (e) {
        console.error('Dashboard fetch error', e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return (
    <div className="loading-state">
      <div className="spinner" />
      <p>Loading your dashboard…</p>
    </div>
  );

  const fmt = (n) => n >= 1000 ? `₹${(n / 1000).toFixed(1)}k` : `₹${n.toFixed(2)}`;
  const today = new Date();
  const firstName = user?.name?.split(' ')[0] || 'there';
  const completionRate = stats.tasksDone + stats.tasksInProgress + stats.tasksPending > 0
    ? Math.round((stats.tasksDone / (stats.tasksDone + stats.tasksInProgress + stats.tasksPending)) * 100)
    : 0;

  return (
    <>
      {/* Welcome banner */}
      <section className="welcome-banner">
        <div className="welcome-content">
          <div className="welcome-eyebrow">
            <Sparkles size={13} /> Your workspace at a glance
          </div>
          <h1 className="welcome-title">Good {today.getHours() < 12 ? 'morning' : today.getHours() < 18 ? 'afternoon' : 'evening'}, {firstName}.</h1>
          <p className="welcome-text">
            {isAdmin
              ? 'Here is what is happening across your people, projects and payroll today.'
              : 'Here is a snapshot of your tasks, leave balance and team activity.'}
          </p>
          <div className="welcome-actions">
            {isAdmin ? (
              <>
                <Link to="/payroll" className="btn btn-light">
                  <CreditCard size={17} /> Run payroll
                </Link>
                <Link to="/leaves" className="btn btn-glass">
                  <Calendar size={17} /> Review leaves
                </Link>
              </>
            ) : (
              <>
                <Link to="/tasks" className="btn btn-light">
                  <CheckSquare size={17} /> View my tasks
                </Link>
                <Link to="/leaves" className="btn btn-glass">
                  <Calendar size={17} /> Request leave
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="welcome-meta">
          <div className="welcome-meta-day">{today.toLocaleDateString('en-US', { weekday: 'long' })}</div>
          <div className="welcome-meta-date">{today.getDate()}</div>
          <div className="welcome-meta-month">{today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div>
        </div>
      </section>

      {/* Stats grid */}
      <div className="stats-grid">
        {isAdmin && <StatCard label="Total Employees" value={stats.employees} icon={<Users size={20} />} sub="Active workforce" />}
        {isAdmin && <StatCard label="Active Teams" value={stats.teams} icon={<Briefcase size={20} />} tone="success" sub="Current departments" />}
        {isAdmin && <StatCard label="Pending Leaves" value={stats.pendingLeaves} icon={<Calendar size={20} />} tone="warning" sub="Awaiting approval" />}
        {isAdmin && <StatCard label="Monthly Payroll" value={fmt(stats.totalPayroll)} icon={<CreditCard size={20} />} tone="danger" sub={`${today.toLocaleString('default', { month: 'long' })} payout`} />}
        <StatCard label="Tasks Pending" value={stats.tasksPending} icon={<Clock size={20} />} tone="warning" sub="Need attention" />
        <StatCard label="In Progress" value={stats.tasksInProgress} icon={<TrendingUp size={20} />} sub="Currently active" />
        <StatCard label="Completed" value={stats.tasksDone} icon={<CheckCircle2 size={20} />} tone="success" sub={`${completionRate}% completion rate`} />
        {!isAdmin && <StatCard label="My Pending Leaves" value={stats.pendingLeaves} icon={<Calendar size={20} />} tone="warning" sub="Pending requests" />}
      </div>

      {/* Recent activity */}
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title"><CheckSquare size={18} /> Recent tasks</h3>
            <Link to="/tasks" className="panel-link">View all <ArrowUpRight size={14} /></Link>
          </div>
          <div className="panel-body">
            {stats.recentTasks.length === 0 ? (
              <div className="empty-state" style={{ padding: '1.5rem 0' }}>
                <Inbox size={30} />
                <p>No tasks assigned yet.</p>
              </div>
            ) : (
              <div className="list">
                {stats.recentTasks.map(task => {
                  const status = TASK_STATUS[task.status] || { label: task.status, className: 'neutral' };
                  return (
                    <div className="list-item" key={task.id}>
                      <div className="list-item-main">
                        <div className="list-item-title">{task.title}</div>
                        <div className="list-item-sub">{task.assignee_name || 'Unassigned'}</div>
                      </div>
                      <span className={`badge ${status.className}`}>{status.label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3 className="panel-title"><Calendar size={18} /> Leave requests</h3>
            <Link to="/leaves" className="panel-link">View all <ArrowUpRight size={14} /></Link>
          </div>
          <div className="panel-body">
            {stats.recentLeaves.length === 0 ? (
              <div className="empty-state" style={{ padding: '1.5rem 0' }}>
                <Inbox size={30} />
                <p>No leave requests found.</p>
              </div>
            ) : (
              <div className="list">
                {stats.recentLeaves.map(leave => {
                  const status = LEAVE_STATUS[leave.status] || { label: leave.status, className: 'neutral' };
                  return (
                    <div className="list-item" key={leave.id}>
                      <div className="list-item-main">
                        <div className="list-item-title">{leave.employee_name}</div>
                        <div className="list-item-sub">
                          {leave.type} leave · {new Date(leave.from_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – {new Date(leave.to_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                      <span className={`badge ${status.className}`}>{status.label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Quick actions */}
      {isAdmin && (
        <section style={{ marginTop: '1.75rem' }}>
          <h3 className="section-title">Quick actions</h3>
          <div className="quick-actions">
            <Link to="/employees" className="quick-action"><Plus size={15} /> Add employee</Link>
            <Link to="/teams" className="quick-action"><Plus size={15} /> Create team</Link>
            <Link to="/tasks" className="quick-action"><CheckSquare size={15} /> Assign task</Link>
            <Link to="/payroll" className="quick-action"><CreditCard size={15} /> Run payroll</Link>
            <Link to="/leaves" className="quick-action"><UserCheck size={15} /> Review leaves</Link>
          </div>
        </section>
      )}
    </>
  );
}
