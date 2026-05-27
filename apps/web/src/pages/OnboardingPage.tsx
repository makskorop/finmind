import { useAuth } from '../auth/AuthContext';

export function OnboardingPage() {
  const { user } = useAuth();

  return (
    <section className="auth-shell">
      <div className="auth-card">
        <h1>Onboarding</h1>
        <p>
          Welcome, {user?.fullName}. Complete your income, expenses, savings goal, and hourly
          rate setup to unlock the app.
        </p>
        <p className="auth-hint">Onboarding stepper UI will be implemented in a follow-up.</p>
      </div>
    </section>
  );
}
