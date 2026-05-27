import { Navigate, Outlet } from 'react-router-dom';
import { isOnboardingComplete } from './auth.utils';
import { useAuth } from './AuthContext';

export function RequireOnboarding() {
  const { user, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <p className="auth-status">Loading session...</p>;
  }

  if (!isOnboardingComplete(user)) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}
