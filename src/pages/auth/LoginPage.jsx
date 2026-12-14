import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import { useAuth } from '../../context/useAuth';
import { loginWithEmail } from '../../services/authService';
import { getAuthErrorMessage, validateEmail } from '../../utils/authValidation';
import './AuthPages.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isEmailVerified, isFirebaseConfigured, refreshProfile } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={isEmailVerified ? '/dashboard' : '/verify-email'} replace />;
  }

  const validateForm = () => {
    const errors = {};
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;
    if (!password) errors.password = 'Password is required.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (!validateForm()) return;

    if (!isFirebaseConfigured) {
      setServerError(
        'Firebase is not configured yet. Please add your credentials in .env.local to log in.'
      );
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      const { user } = await loginWithEmail({ email, password, rememberMe });
      await refreshProfile();

      if (!user.emailVerified) {
        navigate('/verify-email', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Firebase login error:', error.code);
      }
      setServerError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Member Access"
      title="Welcome Back to SkillBridge"
      subtitle="Log in to access your local learning dashboard, switch roles, and manage your profile."
    >
      {serverError && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertCircle size={18} />
          <span>{serverError}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-field">
          <label className="auth-field__label" htmlFor="login-email">
            Email Address
          </label>
          <div className="auth-field__input-wrap">
            <Mail size={17} className="auth-field__icon" />
            <input
              id="login-email"
              type="email"
              className={`auth-field__input ${fieldErrors.email ? 'auth-field__input--error' : ''}`}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setFieldErrors((prev) => ({ ...prev, email: '' }));
                setServerError('');
              }}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
          {fieldErrors.email && <span className="auth-field__error">{fieldErrors.email}</span>}
        </div>

        <div className="auth-field">
          <label className="auth-field__label" htmlFor="login-password">
            Password
          </label>
          <div className="auth-field__input-wrap">
            <Lock size={17} className="auth-field__icon" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className={`auth-field__input auth-field__input--password ${
                fieldErrors.password ? 'auth-field__input--error' : ''
              }`}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldErrors((prev) => ({ ...prev, password: '' }));
                setServerError('');
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
            <button
              type="button"
              className="auth-field__toggle-pw"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {fieldErrors.password && <span className="auth-field__error">{fieldErrors.password}</span>}
        </div>

        <div className="auth-form__between">
          <label className="auth-check">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me</span>
          </label>

          <Link to="/forgot-password" className="auth-link">
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="btn btn--primary auth-submit" disabled={submitting}>
          {submitting ? 'Logging In...' : 'Log In'}
        </button>
      </form>

      <p className="auth-footer-note">
        New to SkillBridge?{' '}
        <Link to="/register" className="auth-link">
          Create a free account
        </Link>
      </p>
    </AuthLayout>
  );
}

