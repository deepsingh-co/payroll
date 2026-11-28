import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthShell from '../components/AuthShell';
import { Mail, ArrowRight, ArrowLeft } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resetToken, setResetToken] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);
    setResetToken('');

    try {
      const API_URL = 'http://localhost:5000/api';
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong.');
      }

      setMessage(data.message);
      if (data.reset_token) {
        setResetToken(data.reset_token);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your work email and we'll send you reset instructions."
      footer={
        <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <ArrowLeft size={15} /> Back to sign in
        </Link>
      }
    >
      {error && <div className="error-message">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {resetToken && (
        <div className="demo-token">
          <p>Demo reset token</p>
          <code>{resetToken}</code>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => navigate(`/reset-password?token=${resetToken}`)}
          >
            Continue to reset <ArrowRight size={15} />
          </button>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email address</label>
          <input
            type="email" id="email" className="form-input"
            value={email} onChange={e => setEmail(e.target.value)}
            placeholder="you@company.com" required autoComplete="email"
          />
        </div>

        <button type="submit" className="btn" disabled={isLoading}>
          {isLoading ? (
            <>
              <span className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.35)', borderLeftColor: '#fff' }} />
              Sending…
            </>
          ) : (
            <>
              <Mail size={18} /> Send reset instructions
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
