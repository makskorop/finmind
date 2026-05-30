import type { WillpowerWins } from '@finmind/shared-types';
import { formatUah, parseMoney } from '@/utils/format-currency';
import { formatHoursAndMinutes } from '@/utils/format-hours';

interface WillpowerWinsCardProps {
  data: WillpowerWins;
}

export function WillpowerWinsCard({ data }: WillpowerWinsCardProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-500">Willpower Wins</h3>
      <p className="mt-2 text-2xl font-bold text-emerald-600">
        {formatUah(parseMoney(data.totalSavedMoney))}
      </p>
      <p className="mt-1 text-sm text-slate-500">
        {formatHoursAndMinutes(data.totalSavedHours)} saved · {data.canceledCount}{' '}
        items canceled
      </p>
    </section>
  );
}
