import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

interface PlaceholderPageProps {
  title: string;
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  const { user, logout } = useAuth();

  return (
    <section className="app-page">
      <header className="app-header">
        <h1>{title}</h1>
        <nav className="app-nav">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/analytics">Analytics</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/profile">Profile</Link>
        </nav>
        <div className="app-user">
          <span>{user?.fullName}</span>
          <button type="button" onClick={() => void logout()}>
            Logout
          </button>
        </div>
      </header>
      <p className="app-placeholder">
        {title} screen placeholder. Authentication is wired and this route is protected.
      </p>
    </section>
  );
}
