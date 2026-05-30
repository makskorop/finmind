import { useDashboardQuery } from '@/features/dashboard/api/dashboard.queries';
import { CashFlowInsightsCard } from '@/features/dashboard/components/cash-flow-insights-card';
import { QuickActionsFeed } from '@/features/dashboard/components/quick-actions-feed';
import { SafeToSpendCard } from '@/features/dashboard/components/safe-to-spend-card';
import { VelocityMonitorCard } from '@/features/dashboard/components/velocity-monitor-card';
import { WillpowerWinsCard } from '@/features/dashboard/components/willpower-wins-card';

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="h-40 rounded-3xl bg-slate-200" />
      <div className="h-48 rounded-3xl bg-slate-200" />
      <div className="grid grid-cols-3 gap-4 max-md:grid-cols-1">
        <div className="h-32 rounded-3xl bg-slate-200" />
        <div className="h-32 rounded-3xl bg-slate-200" />
        <div className="h-32 rounded-3xl bg-slate-200" />
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { data, isPending, isError, error, refetch } = useDashboardQuery();

  if (isPending) {
    return <DashboardSkeleton />;
  }

  if (isError) {
    return (
      <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-center text-red-500">
        <p className="font-medium">Could not load dashboard</p>
        <p className="mt-1 text-sm">
          {(error as Error).message ?? 'Something went wrong'}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 text-sm font-semibold underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <SafeToSpendCard data={data.safeToSpend} />
      <CashFlowInsightsCard cashFlow={data.cashFlow} />
      <div className="grid grid-cols-3 gap-4 max-md:grid-cols-1">
        <VelocityMonitorCard cashFlow={data.cashFlow} />
        <WillpowerWinsCard data={data.willpowerWins} />
        <QuickActionsFeed
          transactions={data.recentTransactions}
        />
      </div>
    </div>
  );
}
