import { Link, NavLink } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { UserDropdown } from './user-dropdown';
import { BarChart3, Heart, LayoutDashboard } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
] as const;

interface AppHeaderProps {
  onLogout: () => void;
}

export function AppHeader({ onLogout }: AppHeaderProps) {

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex h-full min-w-0 items-center gap-6">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 shrink-0 text-lg font-semibold tracking-tight text-slate-900"
          >
            <img src="/logo.svg" alt="FinMind Logo" className="h-6 w-6" />
            <span>FinMind</span>
          </Link>

          <nav className="hidden h-full items-center gap-6 md:flex" aria-label="Main">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'flex h-full items-center border-b-2 px-1 text-sm font-medium transition-colors pt-1 gap-1.5',
                      isActive
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900',
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <UserDropdown onLogout={onLogout} />
        </div>
      </div>
    </header>
  );
}
