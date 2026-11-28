import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import AuthShell from '../components/AuthShell';
import { MailCheck, ShieldCheck, ArrowLeft } from 'lucide-react';

export default function VerifyEmail() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [status, setStatus] = useState('idle'); // idle, verifying, success, error
  const [message, setMessage] = useState('');

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('verifying');
    setMessage('');

    if (!email || !token) {
      setStatus('error');
      setMessage('Please enter both email and verification code.');
      return;
    }

    try {
      const API_URL = 'http://localhost:5000/api';
      const response = await fetch(`${API_URL}/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to verify email.');
      }

      setStatus('success');
      setMessage(data.message);

      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setStatus('error');
      setMessage(err.message);
    }
  };

  return (
    <AuthShell
      title="Verify your account"
      subtitle="Enter the 6-digit code sent to your work email."
      footer={
        <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <ArrowLeft size={15} /> Back to sign in
        </Link>
      }
    >
      {status === 'success' ? (
        <div className="empty-state" style={{ padding: '1.5rem 0' }}>
          <ShieldCheck color="var(--success-text)" size={56} />
          <p style={{ color: 'var(--success-text)', fontWeight: 600, fontSize: '1rem' }}>{message}</p>
          <p style={{ fontSize: '0.8rem' }}>Redirecting to sign in…</p>
        </div>
      ) : (
        <>
          {status === 'error' && <div className="error-message">{message}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input
                type="email" id="email" className="form-input"
                value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@company.com" required autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="token">6-digit verification code</label>
              <input
                type="text" id="token" className="form-input"
                value={token} onChange={e => setToken(e.target.value)}
                placeholder="123456" required
                maxLength="6" inputMode="numeric" autoComplete="one-time-code"
                style={{ letterSpacing: '0.35em', fontSize: '1.15rem', textAlign: 'center', fontWeight: 600 }}
              />
            </div>

            <button type="submit" className="btn" disabled={status === 'verifying'}>
              {status === 'verifying' ? (
                <>
                  <span className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.35)', borderLeftColor: '#fff' }} />
                  Verifying…
                </>
              ) : (
                <>
                  <MailCheck size={18} /> Verify code
                </>
              )}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
