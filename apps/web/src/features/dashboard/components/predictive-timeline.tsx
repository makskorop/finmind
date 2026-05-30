import { useState } from 'react';
import type { CashFlowInsight } from '@finmind/shared-types';
import { cn } from '@/lib/cn';
import { formatUah, parseMoney } from '@/utils/format-currency';

interface PredictiveTimelineProps {
  cashFlow: CashFlowInsight;
}

export function PredictiveTimeline({ cashFlow }: PredictiveTimelineProps) {
  const [activeTick, setActiveTick] = useState<'today' | 'projected' | 'monthEnd'>(
    'today',
  );

  const projected = parseMoney(cashFlow.projectedBalance);
  const velocity = parseMoney(cashFlow.velocity7DayMoney);

  const ticks = [
    {
      id: 'today' as const,
      label: 'Today',
      detail: `7-day velocity: ${formatUah(velocity)}/day`,
      position: '8%',
    },
    {
      id: 'projected' as const,
      label: 'Projected',
      detail: `Month-end balance: ${formatUah(projected)}`,
      position: '55%',
    },
    {
      id: 'monthEnd' as const,
      label: 'Month end',
      detail: cashFlow.monthEndDate,
      position: '92%',
    },
  ];

  const active = ticks.find((t) => t.id === activeTick) ?? ticks[0];

  return (
    <div className="mt-4 space-y-3">
      <div className="relative h-16 rounded-2xl bg-slate-50 px-2">
        <div className="absolute left-4 right-4 top-1/2 h-0.5 -translate-y-1/2 bg-slate-200" />
        {ticks.map((tick) => (
          <button
            key={tick.id}
            type="button"
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ left: tick.position }}
            onClick={() => setActiveTick(tick.id)}
            aria-label={tick.label}
          >
            <span
              className={cn(
                'block h-3 w-3 rounded-full border-2 transition-colors',
                activeTick === tick.id
                  ? 'border-blue-600 bg-blue-600'
                  : 'border-slate-300 bg-white hover:border-blue-400',
              )}
            />
          </button>
        ))}
      </div>
      <p className="text-center text-sm text-slate-600">
        <span className="font-semibold text-slate-900">{active.label}:</span>{' '}
        {active.detail}
      </p>
    </div>
  );
}
