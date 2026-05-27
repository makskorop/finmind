import { Navigate, Outlet } from 'react-router-dom';
import { getPostAuthPath } from './auth.utils';
import { useAuth } from './AuthContext';

export function RequireGuest() {
  const { isAuthenticated, user, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <p className="auth-status">Loading session...</p>;
  }

  if (isAuthenticated && user) {
    return <Navigate to={getPostAuthPath(user)} replace />;
  }

  return <Outlet />;
}
