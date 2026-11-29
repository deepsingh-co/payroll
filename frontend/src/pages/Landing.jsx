import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import TiltCard from '../components/landing/TiltCard';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  CreditCard,
  IndianRupee,
  Lock,
  Mail,
  Menu,
  MousePointerClick,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';

const Hero3D = lazy(() => import('../components/landing/Hero3D'));

const FEATURES = [
  {
    icon: CreditCard,
    title: 'Automated payroll',
    text: 'Calculate salaries, bonuses, overtime and taxes in one run — with a complete transaction trail.',
  },
  {
    icon: Clock3,
    title: 'Attendance & hours',
    text: 'Daily check-ins, check-outs and monthly working hours, visible to admins and employees.',
  },
  {
    icon: CalendarCheck2,
    title: 'Leave management',
    text: 'Apply, approve and reject time-off requests with live status filters and clear balances.',
  },
  {
    icon: Users,
    title: 'Team workspaces',
    text: 'Group people into teams, assign leaders and keep every conversation in the right channel.',
  },
  {
    icon: ClipboardCheck,
    title: 'Task verification',
    text: 'Assign work by complexity, submit deliverables for review and reward completed tasks.',
  },
  {
    icon: TrendingUp,
    title: 'Performance insights',
    text: 'Track completion rates and missed deadlines, and surface promotion-ready performers.',
  },
];

const STEPS = [
  {
    number: '01',
    icon: UserPlus,
    title: 'Set up your people',
    text: 'Add employees, roles, salaries and bank details. Invite admins and team leads in minutes.',
  },
  {
    number: '02',
    icon: Zap,
    title: 'Run the month',
    text: 'Attendance, leaves and task bonuses feed straight into automatic payroll calculations.',
  },
  {
    number: '03',
    icon: BadgeCheck,
    title: 'Pay and celebrate',
    text: 'Payments are processed, notifications go out and performance insights update instantly.',
  },
];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setReduced(event.matches);
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  return reduced;
}

class SceneBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function SceneFallback() {
  return (
    <div className="scene-fallback" aria-hidden="true">
      <div className="fallback-payslip">
        <div className="fallback-row">
          <span className="fallback-logo"><Wallet size={17} /></span>
          <div className="fallback-brand">
            <strong>Smart Payroll</strong>
            <span>Monthly payslip</span>
          </div>
        </div>
        <span className="fallback-label">Net salary</span>
        <strong className="fallback-amount">₹48,250.00</strong>
        <div className="fallback-bars">
          {[38, 62, 48, 78, 96].map((height, index) => (
            <span key={index} style={{ height: `${height}%` }} />
          ))}
        </div>
        <div className="fallback-foot">
          <span>Payday · 30 Nov</span>
          <span className="fallback-check"><CheckCircle2 size={15} /></span>
        </div>
      </div>
      <div className="fallback-coin fallback-coin--one"><IndianRupee size={22} /></div>
      <div className="fallback-coin fallback-coin--two"><IndianRupee size={16} /></div>
    </div>
  );
}

export default function Landing() {
  const { user, loading } = useAuth();
  const reducedMotion = usePrefersReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [runSignal, setRunSignal] = useState(0);
  const [runCount, setRunCount] = useState(0);
  const [showStatus, setShowStatus] = useState(false);
  const statusTimer = useRef(null);

  useEffect(() => () => clearTimeout(statusTimer.current), []);

  if (loading) {
    return (
      <div className="landing-loading">
        <div className="spinner" />
        <p>Preparing your workspace…</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const runDemo = () => {
    setRunSignal(Date.now());
    setRunCount((count) => count + 1);
    setShowStatus(true);
    clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setShowStatus(false), 5000);
  };

  const year = new Date().getFullYear();

  return (
    <div className="landing">
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="landing-nav">
        <div className="landing-container landing-nav-inner">
          <Link to="/" className="landing-brand" aria-label="Smart Payroll home">
            <span className="brand-mark"><Wallet size={20} /></span>
            <span className="landing-brand-text">
              <strong>Smart Payroll</strong>
              <small>HR workspace</small>
            </span>
          </Link>

          <nav className="landing-links" aria-label="Main navigation">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#security">Security</a>
          </nav>

          <div className="landing-nav-actions">
            <Link to="/login" className="btn btn-ghost">Sign in</Link>
            <Link to="/login?demo=admin" className="btn">
              Try the demo <ArrowRight size={16} />
            </Link>
          </div>

          <button
            type="button"
            className="landing-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="landing-mobile-menu">
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
            <a href="#security" onClick={() => setMenuOpen(false)}>Security</a>
            <Link to="/login" onClick={() => setMenuOpen(false)}>Sign in</Link>
            <Link to="/login?demo=admin" className="btn" onClick={() => setMenuOpen(false)}>
              Try the demo <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </header>

      <main id="main">
        <section className="landing-hero">
          <div className="landing-container hero-grid">
            <div className="hero-copy">
              <span className="hero-eyebrow">
                <Sparkles size={14} /> Payroll · People · Performance
              </span>
              <h1 className="hero-title">
                Payroll that runs itself.
                <span className="hero-accent">Teams that thrive.</span>
              </h1>
              <p className="hero-text">
                One workspace for salaries, attendance, leave, tasks and performance.
                Smart Payroll keeps your people paid accurately — and your team moving
                forward without the spreadsheet chaos.
              </p>

              <div className="hero-actions">
                <Link to="/login?demo=admin" className="btn btn-lg">
                  Explore the live demo <ArrowRight size={18} />
                </Link>
                <a href="#features" className="btn btn-secondary btn-lg">
                  <PlayCircle size={18} /> See what&apos;s inside
                </a>
              </div>

              <div className="hero-trust">
                <span><CheckCircle2 size={15} /> No setup required</span>
                <span><ShieldCheck size={15} /> Role-based access</span>
                <span><Zap size={15} /> Instant payroll runs</span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="scene-shell">
                <div className="scene-canvas">
                  <SceneBoundary fallback={<SceneFallback />}>
                    <Suspense fallback={<SceneFallback />}>
                      <Hero3D
                        runSignal={runSignal}
                        onRun={runDemo}
                        reducedMotion={reducedMotion}
                      />
                    </Suspense>
                  </SceneBoundary>
                </div>

                <div className="scene-chip scene-chip--top" aria-hidden="true">
                  <span className="scene-chip-icon"><CreditCard size={16} /></span>
                  <span>
                    <strong>₹48,250</strong>
                    <small>Salary credited</small>
                  </span>
                </div>

                <div className="scene-chip scene-chip--bottom" aria-hidden="true">
                  <span className="scene-chip-icon scene-chip-icon--success"><Users size={16} /></span>
                  <span>
                    <strong>11 people</strong>
                    <small>Paid automatically</small>
                  </span>
                </div>

                <div className={`scene-status ${showStatus ? 'is-visible' : ''}`} role="status" aria-live="polite">
                  {showStatus && (
                    <>
                      <CheckCircle2 size={16} />
                      Demo payroll complete · ₹1,24,500 paid
                    </>
                  )}
                </div>

                <div className="scene-hint">
                  <MousePointerClick size={14} />
                  Drag to rotate · Click the payslip to run payroll
                </div>
              </div>

              <div className="scene-actions">
                <button type="button" className="btn btn-secondary" onClick={runDemo}>
                  <Zap size={16} />
                  {runCount > 0 ? 'Run it again' : 'Run demo payroll'}
                </button>
                <span className="scene-caption" role="status" aria-live="polite">
                  {runCount > 0
                    ? `You've run ${runCount} demo payroll${runCount === 1 ? '' : 's'}.`
                    : 'Interactive 3D — no signup needed.'}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-stats-band" aria-label="Platform highlights">
          <div className="landing-container landing-stats">
            <div className="landing-stat">
              <strong>100%</strong>
              <span>Automated payroll runs</span>
            </div>
            <div className="landing-stat">
              <strong>7</strong>
              <span>Connected HR modules</span>
            </div>
            <div className="landing-stat">
              <strong>2</strong>
              <span>Purpose-built roles</span>
            </div>
            <div className="landing-stat">
              <strong>24/7</strong>
              <span>Access from anywhere</span>
            </div>
          </div>
        </section>

        <section className="landing-section" id="features">
          <div className="landing-container">
            <div className="section-head">
              <span className="section-eyebrow"><Sparkles size={14} /> Everything in one place</span>
              <h2 className="section-title">A complete people operations toolkit.</h2>
              <p className="section-subtitle">
                Replace scattered spreadsheets and chat threads with one calm, connected
                workspace. Hover a card to see it respond in 3D.
              </p>
            </div>

            <div className="features-grid">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <TiltCard key={feature.title} className="feature-card">
                    <span className="feature-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="feature-icon"><Icon size={22} /></span>
                    <h3 className="feature-title">{feature.title}</h3>
                    <p className="feature-text">{feature.text}</p>
                  </TiltCard>
                );
              })}
            </div>
          </div>
        </section>

        <section className="landing-section" id="how-it-works">
          <div className="landing-container">
            <div className="section-head">
              <span className="section-eyebrow"><Zap size={14} /> Simple by design</span>
              <h2 className="section-title">From setup to payday in three steps.</h2>
              <p className="section-subtitle">
                No payroll expertise required. Smart Payroll handles the calculations,
                notifications and audit trail for you.
              </p>
            </div>

            <div className="steps-grid">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <article className="step-card" key={step.number}>
                    <span className="step-number">{step.number}</span>
                    <span className="step-icon"><Icon size={21} /></span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="landing-section" id="security">
          <div className="landing-container">
            <div className="security-panel">
              <div className="security-copy">
                <span className="section-eyebrow section-eyebrow--light"><ShieldCheck size={14} /> Security by design</span>
                <h2 className="section-title section-title--light">Your payroll data stays yours.</h2>
                <p className="security-text">
                  Salary details are sensitive by nature. Smart Payroll keeps every record
                  behind role-aware access, encrypted credentials and a transparent
                  transaction history.
                </p>

                <ul className="security-points">
                  <li>
                    <span><Lock size={16} /></span>
                    <div>
                      <strong>Role-based access</strong>
                      <small>Admins and employees only see what they should.</small>
                    </div>
                  </li>
                  <li>
                    <span><ShieldCheck size={16} /></span>
                    <div>
                      <strong>Audit-ready flows</strong>
                      <small>Every payroll run records each step and timestamp.</small>
                    </div>
                  </li>
                  <li>
                    <span><Mail size={16} /></span>
                    <div>
                      <strong>Private notifications</strong>
                      <small>Payslip alerts go directly to the employee inbox.</small>
                    </div>
                  </li>
                </ul>
              </div>

              <TiltCard className="security-visual">
                <div className="security-stack" aria-hidden="true">
                  <div className="security-card security-card--back" />
                  <div className="security-card security-card--mid" />
                  <div className="security-card security-card--front">
                    <span className="security-card-icon"><ShieldCheck size={26} /></span>
                    <strong>Protected by default</strong>
                    <span>Role-based access</span>
                    <div className="security-card-rows">
                      <div><span /> Admin · full access</div>
                      <div><span className="is-green" /> Employee · self-service</div>
                      <div><span className="is-amber" /> Audit trail · always on</div>
                    </div>
                    <div className="security-card-lines">
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>
          </div>
        </section>

        <section className="landing-cta">
          <div className="landing-container cta-panel">
            <div className="cta-copy">
              <span className="section-eyebrow section-eyebrow--light"><Sparkles size={14} /> Ready when you are</span>
              <h2>Make payday the easiest day of the month.</h2>
              <p>Open the full workspace with a demo account — admin or employee, no signup required.</p>
            </div>
            <div className="cta-actions">
              <Link to="/login?demo=admin" className="btn btn-light">
                <ShieldCheck size={17} /> Open admin demo
              </Link>
              <Link to="/login?demo=employee" className="btn btn-glass">
                <Users size={17} /> Open employee demo
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container footer-grid">
          <div className="footer-brand">
            <Link to="/" className="landing-brand" aria-label="Smart Payroll home">
              <span className="brand-mark"><Wallet size={20} /></span>
              <span className="landing-brand-text">
                <strong>Smart Payroll</strong>
                <small>HR workspace</small>
              </span>
            </Link>
            <p>
              Payroll, people and performance in one place. Built for teams that
              would rather spend time on the work that matters.
            </p>
          </div>

          <div className="footer-links">
            <div>
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#how-it-works">How it works</a>
              <a href="#security">Security</a>
            </div>
            <div>
              <h4>Get started</h4>
              <Link to="/login">Sign in</Link>
              <Link to="/login?demo=admin">Admin demo</Link>
              <Link to="/login?demo=employee">Employee demo</Link>
            </div>
          </div>
        </div>

        <div className="landing-container footer-bottom">
          <span>© {year} Smart Payroll. Built for modern people teams.</span>
          <span>Payroll · People · Performance</span>
        </div>
      </footer>
    </div>
  );
}
