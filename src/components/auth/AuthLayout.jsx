import { AlertTriangle } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { firebaseMissingVars, isFirebaseConfigured } from '../../firebase/config';
import './AuthLayout.css';

export default function AuthLayout({ eyebrow, title, subtitle, children, wide = false }) {
  return (
    <PublicLayout>
      <section className="auth-page">
        <div className="container">
          <div className={`auth-card ${wide ? 'auth-card--wide' : ''}`}>
            <div className="auth-card__header">
              {eyebrow && <span className="section__eyebrow">{eyebrow}</span>}
              <h1 className="auth-card__title">{title}</h1>
              {subtitle && <p className="auth-card__subtitle">{subtitle}</p>}
            </div>

            {!isFirebaseConfigured && (
              <div className="auth-alert auth-alert--warning" role="alert">
                <AlertTriangle size={18} />
                <div>
                  <strong>Firebase Configuration Required</strong>
                  <p>
                    Add your Firebase Web App credentials in <code>.env.local</code> (missing:{' '}
                    <code>{firebaseMissingVars.join(', ')}</code>) and restart the dev server. See{' '}
                    <code>docs/FIREBASE_SETUP.md</code> for setup steps.
                  </p>
                </div>
              </div>
            )}

            {children}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

