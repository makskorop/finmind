import { Link } from 'react-router-dom';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover/popover';
import { useAuth } from '@/features/auth/use-auth';

interface UserDropdownProps {
  onLogout: () => void;
}

export function UserDropdown({ onLogout }: UserDropdownProps) {
  const { user } = useAuth();
  const initials = user?.fullName?.charAt(0).toUpperCase() || 'U';

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          aria-label="User menu"
        >
          {initials}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-0">
        <div className="flex flex-col px-4 py-3">
          <span className="truncate text-sm font-medium text-slate-900">{user?.fullName}</span>
          <span className="truncate text-xs text-slate-500">{user?.email}</span>
        </div>
        <div className="h-px bg-slate-100" />
        <div className="flex flex-col py-1">
          <Link
            to="/profile"
            className="px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900"
          >
            My Profile
          </Link>
          <div className="px-4 py-2 text-sm text-slate-400 cursor-not-allowed">
            Notification
          </div>
        </div>
        <div className="h-px bg-slate-100" />
        <div className="p-1">
          <button
            onClick={onLogout}
            className="w-full rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900"
          >
            Log out
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
