import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import { useAuth } from '../../context/useAuth';
import { sendPasswordReset } from '../../services/authService';
import { getAuthErrorMessage, validateEmail } from '../../utils/authValidation';
import './AuthPages.css';

export default function ForgotPasswordPage() {
  const { isFirebaseConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [serverError, setServerError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const emailErr = validateEmail(email);
    if (emailErr) {
      setFieldError(emailErr);
      return;
    }

    if (!isFirebaseConfigured) {
      setServerError(
        'Firebase is not configured yet. Please add your credentials in .env.local to send reset emails.'
      );
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Password Recovery"
      title="Reset Your Password"
      subtitle="Enter your registered email address and we will send you a password reset link."
    >
      {serverError && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertCircle size={18} />
          <span>{serverError}</span>
        </div>
      )}

      {sent ? (
        <div className="auth-verify-box">
          <div className="auth-alert auth-alert--success">
            <CheckCircle2 size={18} />
            <span>
              A password reset link has been sent to <strong>{email}</strong>. Please check your
              inbox and spam folder.
            </span>
          </div>
          <Link to="/login" className="btn btn--primary auth-submit">
            Return to Log In
          </Link>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label className="auth-field__label" htmlFor="reset-email">
              Registered Email Address
            </label>
            <div className="auth-field__input-wrap">
              <Mail size={17} className="auth-field__icon" />
              <input
                id="reset-email"
                type="email"
                className={`auth-field__input ${fieldError ? 'auth-field__input--error' : ''}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFieldError('');
                  setServerError('');
                }}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            {fieldError && <span className="auth-field__error">{fieldError}</span>}
          </div>

          <button type="submit" className="btn btn--primary auth-submit" disabled={submitting}>
            {submitting ? 'Sending Reset Link...' : 'Send Reset Link'}
          </button>
        </form>
      )}

      <p className="auth-footer-note">
        Remembered your password?{' '}
        <Link to="/login" className="auth-link">
          Back to Log In
        </Link>
      </p>
    </AuthLayout>
  );
}

