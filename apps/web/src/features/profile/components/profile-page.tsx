import { PageCard } from '@/components/layout/page-card';
import { useAuth } from '@/features/auth/use-auth';

export function ProfilePage() {
  const { user } = useAuth();

  return (
    <PageCard title="Profile" description="Manage your account settings.">
      <dl className="grid gap-4 max-md:grid-cols-1 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Name</dt>
          <dd className="mt-1 text-sm font-medium text-slate-900">{user?.fullName}</dd>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Email</dt>
          <dd className="mt-1 text-sm font-medium text-slate-900">{user?.email}</dd>
        </div>
      </dl>
    </PageCard>
  );
}
