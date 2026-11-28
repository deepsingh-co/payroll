import { Wallet, ShieldCheck, Zap, BarChart3 } from 'lucide-react';

const FEATURES = [
  {
    icon: <Zap size={17} />,
    title: 'Automated payroll runs',
    text: 'Salaries, bonuses and taxes calculated on schedule.',
  },
  {
    icon: <ShieldCheck size={17} />,
    title: 'Role-based access',
    text: 'Admins and employees see exactly what they need.',
  },
  {
    icon: <BarChart3 size={17} />,
    title: 'Live people insights',
    text: 'Attendance, leaves and performance in one view.',
  },
];

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <section className="auth-brand" aria-label="Smart Payroll overview">
        <div className="auth-brand-inner">
          <div className="auth-brand-logo">
            <span className="brand-mark">
              <Wallet size={21} />
            </span>
            Smart Payroll
          </div>

          <h1 className="auth-headline">
            Payroll, people and performance <span>in one place.</span>
          </h1>
          <p className="auth-subline">
            A modern HR workspace that keeps your team paid accurately and your
            operations moving — without the spreadsheet chaos.
          </p>

          <ul className="auth-features">
            {FEATURES.map(feature => (
              <li className="auth-feature" key={feature.title}>
                <span className="auth-feature-icon">{feature.icon}</span>
                <span>
                  <strong>{feature.title}</strong>
                  <span>{feature.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="auth-brand-footer">
          <div className="auth-stat">
            <strong>100%</strong>
            <span>Automated payroll</span>
          </div>
          <div className="auth-stat">
            <strong>1 hub</strong>
            <span>For people operations</span>
          </div>
          <div className="auth-stat">
            <strong>24/7</strong>
            <span>Workspace access</span>
          </div>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <header className="auth-card-header">
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </header>

          {children}

          {footer && <div className="auth-footer">{footer}</div>}
        </div>
      </section>
    </div>
  );
}
