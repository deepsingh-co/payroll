import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import AuthShell from '../components/AuthShell';
import { Lock, ArrowLeft } from 'lucide-react';

export default function ResetPassword() {
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tokenParam = searchParams.get('token');
    if (tokenParam) {
      setToken(tokenParam);
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (newPassword !== confirmPassword) {
      return setError('Passwords do not match.');
    }

    if (newPassword.length < 6) {
      return setError('Password must be at least 6 characters.');
    }

    setIsLoading(true);

    try {
      const API_URL = 'http://localhost:5000/api';
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, new_password: newPassword })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to reset password.');
      }

      setMessage(data.message + ' Redirecting to login…');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Create a strong password with at least 6 characters."
      footer={
        <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <ArrowLeft size={15} /> Back to sign in
        </Link>
      }
    >
      {error && <div className="error-message">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-group" style={{ display: token ? 'none' : 'block' }}>
          <label htmlFor="token">Reset token</label>
          <input
            type="text" id="token" className="form-input"
            value={token} onChange={e => setToken(e.target.value)}
            placeholder="Paste your reset token" required={!token}
          />
        </div>

        <div className="form-group">
          <label htmlFor="newPassword">New password</label>
          <input
            type="password" id="newPassword" className="form-input"
            value={newPassword} onChange={e => setNewPassword(e.target.value)}
            placeholder="••••••••" required minLength="6" autoComplete="new-password"
          />
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm new password</label>
          <input
            type="password" id="confirmPassword" className="form-input"
            value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
            placeholder="••••••••" required minLength="6" autoComplete="new-password"
          />
        </div>

        <button type="submit" className="btn" disabled={isLoading}>
          {isLoading ? (
            <>
              <span className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.35)', borderLeftColor: '#fff' }} />
              Resetting…
            </>
          ) : (
            <>
              <Lock size={18} /> Reset password
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
