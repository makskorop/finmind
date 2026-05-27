import { AuthLayout } from '@/components/layout/auth-layout';
import { useAuth } from '@/features/auth/use-auth';

export function OnboardingPage() {
  const { user } = useAuth();

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold text-slate-900">Onboarding</h1>
      <p className="mt-2 text-sm text-slate-500">
        Welcome, {user?.fullName}. Complete your income, expenses, savings goal, and hourly rate
        setup to unlock the app.
      </p>
      <p className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
        Onboarding stepper UI will be implemented in a follow-up.
      </p>
    </AuthLayout>
  );
}
