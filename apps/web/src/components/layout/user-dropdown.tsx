import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover/popover';
import { useAuth } from '@/features/auth/use-auth';

interface UserDropdownProps {
  onLogout: () => void;
}

import { useUnreadCountQuery } from '@/features/notifications/api/notifications.queries';

export function UserDropdown({ onLogout }: UserDropdownProps) {
  const { user } = useAuth();
  const { data: unreadData } = useUnreadCountQuery();
  const unreadCount = unreadData?.count ?? 0;
  const [isOpen, setIsOpen] = useState(false);
  
  const initials = user?.fullName?.charAt(0).toUpperCase() || 'U';

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button
          className="relative flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          aria-label="User menu"
        >
          {initials}
          {unreadCount > 0 && (
            <span className="absolute bottom-0 left-0 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500 border-2 border-white"></span>
            </span>
          )}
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
            onClick={() => setIsOpen(false)}
            className="px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900"
          >
            My Profile
          </Link>
          <Link
            to="/notifications"
            onClick={() => setIsOpen(false)}
            className="px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex justify-between items-center"
          >
            <span>Notifications</span>
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                {unreadCount}
              </span>
            )}
          </Link>
        </div>
        <div className="h-px bg-slate-100" />
        <div className="p-1">
          <button
            onClick={() => {
              setIsOpen(false);
              onLogout();
            }}
            className="w-full rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900"
          >
            Log out
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
