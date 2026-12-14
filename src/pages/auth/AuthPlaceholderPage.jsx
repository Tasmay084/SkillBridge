import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, UserPlus } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import './AuthPlaceholderPage.css';

export default function AuthPlaceholderPage({ mode }) {
  const isLogin = mode === 'login';

  return (
    <PublicLayout>
      <section className="auth-placeholder">
        <div className="container">
          <div className="auth-placeholder__card">
            <span className="auth-placeholder__icon">
              {isLogin ? <Lock size={24} /> : <UserPlus size={24} />}
            </span>

            <span className="section__eyebrow">Phase 2 Upcoming Feature</span>

            <h1>{isLogin ? 'Member Log In' : 'Create Your SkillBridge Account'}</h1>

            <p>
              {isLogin
                ? 'Secure member sign-in with Firebase Authentication will be implemented in Phase 2. Right now, you can explore the complete SkillBridge homepage, search local skills, and preview sample provider profiles without logging in.'
                : 'Full learner and local skill-provider registration (with neighbourhood profiles and Firebase Authentication) will be implemented in Phase 2. Meanwhile, feel free to explore the homepage and demo walkthrough.'}
            </p>

            <div className="auth-placeholder__actions">
              <Link to="/" className="btn btn--primary">
                <ArrowLeft size={16} />
                <span>Back to Homepage</span>
              </Link>

              <Link
                to={isLogin ? '/register' : '/login'}
                className="btn btn--secondary"
              >
                {isLogin ? 'Go to Registration Preview' : 'Go to Log In Preview'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

