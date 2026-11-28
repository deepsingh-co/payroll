import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import {
  TrendingUp, CheckCircle2, AlertTriangle, Award, Target,
  CalendarX, Sparkles, BarChart3
} from 'lucide-react';

const getTone = (percentage) => {
  if (percentage >= 80) return { color: 'var(--success-text)', fill: 'linear-gradient(90deg, #10b981, #34d399)' };
  if (percentage >= 50) return { color: 'var(--warning-text)', fill: 'linear-gradient(90deg, #f59e0b, #fbbf24)' };
  return { color: 'var(--danger)', fill: 'linear-gradient(90deg, #ef4444, #f87171)' };
};

function ProgressCard({ name, completed, total, percentage, promotionRecommended }) {
  const tone = getTone(percentage);

  return (
    <article className="progress-card">
      <div className="progress-header">
        <h3 className="progress-name">
          <span className="stat-icon" style={{ width: 34, height: 34, borderRadius: 10 }}>
            <TrendingUp size={17} />
          </span>
          {name}
          {promotionRecommended && (
            <span className="badge approved">
              <Award size={13} /> Promote
            </span>
          )}
        </h3>
        <span className="progress-value" style={{ color: tone.color }}>{percentage}%</span>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${name} task completion`}
      >
        <div className="progress-fill" style={{ width: `${percentage}%`, background: tone.fill }} />
      </div>

      <div className="progress-meta">
        <span><CheckCircle2 size={15} color="var(--success-text)" /> Completed: <strong>{completed}</strong></span>
        <span><Target size={15} color="var(--info-text)" /> Total tasks: <strong>{total}</strong></span>
      </div>
    </article>
  );
}

export default function Progress() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const response = await api.get('/tasks/progress');
        setProgressData(response.data);
      } catch (error) {
        console.error('Error fetching progress:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, []);

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <p>Calculating performance…</p>
      </div>
    );
  }

  const promoted = isAdmin && Array.isArray(progressData)
    ? progressData.filter(emp => emp.promotion_recommended)
    : [];

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-eyebrow"><BarChart3 size={13} /> Performance</div>
          <h1 className="page-title">Progress</h1>
          <p className="page-subtitle">
            {isAdmin
              ? 'Track task completion across every employee and spot promotion-ready performers.'
              : 'Track your completion rate, deadlines and overall performance.'}
          </p>
        </div>
      </div>

      {promoted.length > 0 && (
        <section className="promotion-banner">
          <h3><Award size={20} /> Promotion recommendations</h3>
          <p>
            Based on task targets and completed work (&ge; 85% completion rate, zero missed
            deadlines), these employees are recommended for a promotion or performance bonus.
          </p>
          <ul className="promotion-tags">
            {promoted.map(emp => (
              <li key={emp.employee_id} className="promotion-tag">
                <CheckCircle2 size={14} /> {emp.name} · {emp.progress_percentage}%
              </li>
            ))}
          </ul>
        </section>
      )}

      {isAdmin && Array.isArray(progressData) ? (
        progressData.length === 0 ? (
          <div className="panel">
            <div className="empty-state">
              <TrendingUp size={38} />
              <h3>No progress data yet</h3>
              <p>Assign tasks to employees to start tracking performance.</p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.25rem' }}>
            {progressData.map(emp => (
              <ProgressCard
                key={emp.employee_id}
                name={emp.name}
                completed={emp.completed_tasks}
                total={emp.total_tasks}
                percentage={emp.progress_percentage}
                promotionRecommended={emp.promotion_recommended}
              />
            ))}
          </div>
        )
      ) : (
        progressData && !Array.isArray(progressData) && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
            <ProgressCard
              name="My Progress"
              completed={progressData.completed_tasks}
              total={progressData.total_tasks}
              percentage={progressData.progress_percentage}
            />

            <section className="panel">
              <div className="panel-header">
                <h3 className="panel-title"><Sparkles size={18} /> Performance insights</h3>
              </div>
              <div className="panel-body">
                <div className="list-item" style={{ marginBottom: '0.9rem' }}>
                  <div className="list-item-main">
                    <div className="list-item-title">Missed deadlines</div>
                    <div className="list-item-sub">Tasks closed after their due date</div>
                  </div>
                  <span className={`badge ${progressData.missed_deadline > 0 ? 'rejected' : 'approved'}`}>
                    <CalendarX size={13} /> {progressData.missed_deadline}
                  </span>
                </div>

                {progressData.missed_deadline > 0 ? (
                  <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                    <AlertTriangle size={17} />
                    <span>You have tasks that missed their deadline. Prioritise pending work to lift your progress score.</span>
                  </div>
                ) : (
                  <div className="alert alert-success" style={{ marginBottom: 0 }}>
                    <CheckCircle2 size={17} />
                    <span>Excellent — no missed deadlines. Keep the streak going.</span>
                  </div>
                )}
              </div>
            </section>
          </div>
        )
      )}
    </>
  );
}
