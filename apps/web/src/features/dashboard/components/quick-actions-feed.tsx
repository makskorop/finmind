import type { Transaction } from '@finmind/shared-types';
import { formatUah, parseMoney } from '@/utils/format-currency';
import { formatHoursAndMinutes } from '@/utils/format-hours';

interface QuickActionsFeedProps {
  transactions: Transaction[];
}

export function QuickActionsFeed({
  transactions,
}: QuickActionsFeedProps) {
  return (
    <section className="relative flex min-h-[180px] flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-500">Quick Actions</h3>

      <ul className="mt-3 flex-1 space-y-2">
        {transactions.length === 0 ? (
          <li className="text-sm text-slate-400">No recent transactions</li>
        ) : (
          transactions.map((tx) => (
            <li
              key={tx.id}
              className="flex items-center justify-between gap-2 text-sm"
            >
              <span className="truncate font-medium text-slate-800">{tx.name}</span>
              <span className="shrink-0 text-slate-500">
                {formatUah(parseMoney(tx.amount))}
                {tx.hoursValue
                  ? ` · ${formatHoursAndMinutes(tx.hoursValue)}`
                  : ''}
              </span>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
