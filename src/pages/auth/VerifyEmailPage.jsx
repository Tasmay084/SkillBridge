import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, LogOut, MailCheck, RefreshCw } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import { useAuth } from '../../context/useAuth';
import { refreshVerificationStatus, resendVerificationEmail } from '../../services/authService';
import { getAuthErrorMessage } from '../../utils/authValidation';
import './AuthPages.css';

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const { user, loading, isAuthenticated, isEmailVerified, refreshProfile, logout } = useAuth();

  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [busyAction, setBusyAction] = useState('');

  if (loading) {
    return (
      <AuthLayout title="Checking Account Status" subtitle="Please wait...">
        <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)' }}>Loading...</p>
      </AuthLayout>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isEmailVerified) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleResend = async () => {
    if (busyAction) return;
    setBusyAction('resend');
    setErrorMessage('');
    setStatusMessage('');

    try {
      await resendVerificationEmail();
      setStatusMessage('Verification email sent. Please check your inbox and spam folder.');
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setBusyAction('');
    }
  };

  const handleRefreshStatus = async () => {
    if (busyAction) return;
    setBusyAction('refresh');
    setErrorMessage('');
    setStatusMessage('');

    try {
      const verified = await refreshVerificationStatus();
      await refreshProfile();

      if (verified) {
        navigate('/dashboard', { replace: true });
      } else {
        setStatusMessage(
          'Your email is still marked as unverified. Please click the link in your verification email first.'
        );
      }
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setBusyAction('');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <AuthLayout
      eyebrow="Email Verification"
      title="Verify Your Email Address"
      subtitle="To keep local community connections safe, please verify your email before accessing your dashboard."
    >
      <div className="auth-verify-box">
        <div className="auth-verify-box__email">{user?.email}</div>

        {errorMessage && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        {statusMessage && (
          <div className="auth-alert auth-alert--success">
            <CheckCircle2 size={18} />
            <span>{statusMessage}</span>
          </div>
        )}

        <div className="auth-verify-box__actions">
          <button
            type="button"
            className="btn btn--primary auth-submit"
            onClick={handleRefreshStatus}
            disabled={Boolean(busyAction)}
          >
            <RefreshCw size={16} />
            <span>
              {busyAction === 'refresh'
                ? 'Checking Status...'
                : "I've Verified — Refresh Status"}
            </span>
          </button>

          <button
            type="button"
            className="btn btn--secondary auth-submit"
            onClick={handleResend}
            disabled={Boolean(busyAction)}
          >
            <MailCheck size={16} />
            <span>
              {busyAction === 'resend' ? 'Sending Email...' : 'Resend Verification Email'}
            </span>
          </button>

          <button
            type="button"
            className="btn btn--secondary auth-submit"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}

