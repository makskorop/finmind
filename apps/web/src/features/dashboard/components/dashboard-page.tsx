import { PageCard } from '@/components/layout/page-card';

export function DashboardPage() {
  return (
    <PageCard
      title="Dashboard"
      description="Your safe-to-spend overview and recent activity will appear here."
    >
      <p className="text-sm text-slate-500">
        Dashboard screen placeholder. Authentication is wired and this route is protected.
      </p>
    </PageCard>
  );
}
