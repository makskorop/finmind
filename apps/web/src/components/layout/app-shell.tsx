import { Outlet, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { AppBottomNav } from '@/components/layout/app-bottom-nav';
import { AppHeader } from '@/components/layout/app-header';
import { Button } from '@/components/ui/button/button';
import { useAuth } from '@/features/auth/use-auth';

const FAB_ROUTES = ['/dashboard', '/analytics', '/wishlist'] as const;

export function AppShell() {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const showFab = FAB_ROUTES.some((route) => pathname.startsWith(route));

  return (
    <div className="flex min-h-svh flex-col bg-slate-50">
      <AppHeader onLogout={() => void logout()} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 md:px-6 md:pb-8">
        <Outlet />
      </main>

      <AppBottomNav />

      {showFab && (
        <Button
          type="button"
          size="icon"
          className="fixed bottom-20 left-4 z-50 h-14 w-14 rounded-full shadow-sm md:bottom-6 md:left-6"
          aria-label="Add"
        >
          <Plus className="h-6 w-6" aria-hidden />
        </Button>
      )}
    </div>
  );
}
