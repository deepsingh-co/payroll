import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AuthShell from '../components/AuthShell';
import { LogIn, ShieldCheck, UserRound } from 'lucide-react';

export default function Login() {
  const [searchParams] = useSearchParams();
  const demo = searchParams.get('demo');

  const [email, setEmail]       = useState(demo === 'admin' ? 'admin@company.com' : demo === 'employee' ? 'alice@company.com' : '');
  const [password, setPassword] = useState(demo === 'admin' ? 'admin123' : demo === 'employee' ? 'employee123' : '');
  const [error, setError]       = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const quickFill = (role) => {
    if (role === 'admin') { setEmail('admin@company.com'); setPassword('admin123'); }
    else                  { setEmail('alice@company.com'); setPassword('employee123'); }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your HR workspace to continue."
      footer={
        <>
          Trouble signing in? <Link to="/forgot-password">Reset your password</Link>
        </>
      }
    >
      {error && <div className="error-message">{error}</div>}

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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label htmlFor="password" style={{ marginBottom: 0 }}>Password</label>
            <Link to="/forgot-password" style={{ fontSize: '0.76rem', fontWeight: 600 }}>
              Forgot password?
            </Link>
          </div>
          <input
            type="password" id="password" className="form-input"
            style={{ marginTop: '0.42rem' }}
            value={password} onChange={e => setPassword(e.target.value)}
            placeholder="••••••••" required autoComplete="current-password"
          />
        </div>

        <button type="submit" className="btn" disabled={isLoading}>
          {isLoading ? (
            <>
              <span className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.35)', borderLeftColor: '#fff' }} />
              Signing in…
            </>
          ) : (
            <>
              <LogIn size={18} /> Sign in
            </>
          )}
        </button>
      </form>

      <div className="auth-divider">Demo accounts</div>
      <div className="demo-grid">
        <button type="button" className="demo-btn" onClick={() => quickFill('admin')}>
          <ShieldCheck size={15} /> Admin
        </button>
        <button type="button" className="demo-btn" onClick={() => quickFill('employee')}>
          <UserRound size={15} /> Employee
        </button>
      </div>
    </AuthShell>
  );
}
