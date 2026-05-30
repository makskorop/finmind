import type { CashFlowInsight } from '@finmind/shared-types';
import { formatUah, parseMoney } from '@/utils/format-currency';
import { formatHoursAndMinutes } from '@/utils/format-hours';

interface VelocityMonitorCardProps {
  cashFlow: CashFlowInsight;
}

export function VelocityMonitorCard({ cashFlow }: VelocityMonitorCardProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-500">7-Day Velocity</h3>
      <p className="mt-2 text-2xl font-bold text-slate-900">
        {formatUah(parseMoney(cashFlow.velocity7DayMoney))}
      </p>
      <p className="mt-1 text-sm text-slate-500">
        {formatHoursAndMinutes(cashFlow.velocity7DayHours)} / day avg
      </p>
    </section>
  );
}
