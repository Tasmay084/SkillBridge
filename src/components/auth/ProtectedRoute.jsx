import { Navigate } from 'react-router-dom';
import PublicLayout from '../../layouts/PublicLayout';
import { useAuth } from '../../context/useAuth';

export default function ProtectedRoute({ children, requireVerified = true }) {
  const { loading, isAuthenticated, isEmailVerified } = useAuth();

  if (loading) {
    return (
      <PublicLayout>
        <div style={{ padding: '96px 24px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
          Loading your SkillBridge account...
        </div>
      </PublicLayout>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireVerified && !isEmailVerified) {
    return <Navigate to="/verify-email" replace />;
  }

  return children;
}

