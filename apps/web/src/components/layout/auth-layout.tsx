import type { ReactNode } from 'react';

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-svh flex-1 items-center justify-center bg-slate-50 px-5 py-8">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex justify-center">
          <img src="/logo.svg" alt="FinMind Logo" className="h-12 w-12" />
        </div>
        {children}
      </div>
    </div>
  );
}
