import { Navigate, Outlet } from 'react-router-dom';
import { LoadingScreen } from '@/components/ui/loading-screen';
import { getPostAuthPath } from '@/features/auth/auth.utils';
import { useAuth } from '@/features/auth/use-auth';

export function RequireGuest() {
  const { isAuthenticated, user, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <LoadingScreen message="Loading session…" />;
  }

  if (isAuthenticated && user) {
    return <Navigate to={getPostAuthPath(user)} replace />;
  }

  return <Outlet />;
}
