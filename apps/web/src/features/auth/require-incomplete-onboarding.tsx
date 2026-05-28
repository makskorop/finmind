import { Navigate, Outlet } from 'react-router-dom';
import { LoadingScreen } from '@/components/ui/loading-screen';
import { isOnboardingComplete } from '@/features/auth/auth.utils';
import { useAuth } from '@/features/auth/use-auth';

export function RequireIncompleteOnboarding() {
  const { user, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <LoadingScreen message="Loading session…" />;
  }

  if (isOnboardingComplete(user)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
