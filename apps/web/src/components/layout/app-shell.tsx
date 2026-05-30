import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { AppShellOutletContext } from '@/components/layout/app-shell-context';
import { AppBottomNav } from '@/components/layout/app-bottom-nav';
import { AppHeader } from '@/components/layout/app-header';
import { TransactionModal } from '@/components/layout/transaction-modal';
import { Button } from '@/components/ui/button/button';
import { useAuth } from '@/features/auth/use-auth';

const FAB_ROUTES = ['/dashboard', '/analytics', '/wishlist'] as const;

export function AppShell() {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const showFab = FAB_ROUTES.some((route) => pathname.startsWith(route));

  return (
    <div className="flex min-h-svh flex-col bg-slate-50">
      <AppHeader onLogout={() => void logout()} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 md:px-6 md:pb-8">
        <Outlet
          context={
            { openTransactionModal: () => setIsModalOpen(true) } satisfies AppShellOutletContext
          }
        />
      </main>

      <AppBottomNav />

      {showFab && (
        <Button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="fixed bottom-20 right-4 z-50 rounded-full shadow-lg md:bottom-6 md:right-6 bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-2"
          aria-label="Add Transaction"
        >
          <Plus className="h-5 w-5" aria-hidden />
          <span>Add Transaction</span>
        </Button>
      )}
      
      <TransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
