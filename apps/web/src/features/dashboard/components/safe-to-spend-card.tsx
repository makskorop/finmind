import type { SafeToSpendWidget } from '@finmind/shared-types';
import { ProgressBar } from '@/components/ui/progress-bar/progress-bar';
import { formatHoursAndMinutes } from '@/utils/format-hours';
import { formatUah, parseMoney } from '@/utils/format-currency';
import { Clock } from 'lucide-react';

interface SafeToSpendCardProps {
  data: SafeToSpendWidget;
}

export function SafeToSpendCard({ data }: SafeToSpendCardProps) {
  const limitHours = formatHoursAndMinutes(data.dailyLimitHours);
  const limitMoney = formatUah(parseMoney(data.dailyLimitMoney));
  const spentHours = formatHoursAndMinutes(data.todaySpentHours);
  const spentMoney = formatUah(parseMoney(data.todaySpentMoney));
  const isOverLimit = data.progressPercent > 100;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-start justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Safe-to-Spend</h2>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
          isOverLimit ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
        }`}>
          {isOverLimit ? 'Limit Exceeded' : "Today's Limit"}
        </span>
      </div>

      <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div className="flex items-baseline gap-3 flex-wrap">
          <p className={`text-5xl font-bold tracking-tight md:text-6xl ${
            isOverLimit ? 'text-red-500' : 'text-emerald-600'
          }`}>
            {limitMoney}
          </p>
          <p className="flex items-center gap-1.5 text-xl font-medium text-slate-400 md:text-2xl">
            <Clock className="h-5 w-5 text-slate-400" />
            {limitHours}
          </p>
        </div>
        <div className="text-sm text-slate-500 flex items-center gap-1.5 flex-wrap">
          <span>Today spent:</span>
          <span className="font-semibold text-slate-700">{spentMoney}</span>
          <span className="flex items-center gap-1 text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            {spentHours}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <ProgressBar value={data.progressPercent} />
        <div className="flex justify-between text-xs text-slate-500">
          <span>{data.progressPercent}% of daily cap</span>
          <span className={isOverLimit ? 'font-medium text-red-500' : ''}>
            {isOverLimit ? 'Over limit' : 'On track'}
          </span>
        </div>
      </div>
    </section>
  );
}
