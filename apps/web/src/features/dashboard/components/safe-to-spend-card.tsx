import type { SafeToSpendWidget } from '@finmind/shared-types';
import { ProgressBar } from '@/components/ui/progress-bar/progress-bar';
import { formatHoursAndMinutes } from '@/utils/format-hours';

interface SafeToSpendCardProps {
  data: SafeToSpendWidget;
}

export function SafeToSpendCard({ data }: SafeToSpendCardProps) {
  const limitHours = formatHoursAndMinutes(data.dailyLimitHours);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-start justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Safe-to-Spend</h2>
        <span className="text-sm font-medium text-slate-500">hours</span>
      </div>

      <div className="mb-6 flex items-end gap-4">
        <p className={`text-5xl font-bold tracking-tight md:text-6xl ${
          data.progressPercent > 100 ? 'text-red-500' : 'text-emerald-600'
        }`}>
          {limitHours}
        </p>
        <p className="pb-2 text-sm text-slate-500">
          Today spent: {formatHoursAndMinutes(data.todaySpentHours)}
        </p>
      </div>

      <div className="space-y-2">
        <ProgressBar value={data.progressPercent} />
        <div className="flex justify-between text-xs text-slate-500">
          <span>{data.progressPercent}% of daily cap</span>
          <span className={data.progressPercent > 100 ? 'font-medium text-red-500' : ''}>
            {data.progressPercent > 100 ? 'Over limit' : 'On track'}
          </span>
        </div>
      </div>
    </section>
  );
}
