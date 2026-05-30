import { CASH_FLOW_STATUS, type CashFlowInsight } from '@finmind/shared-types';
import { PredictiveTimeline } from '@/features/dashboard/components/predictive-timeline';
import { formatUah, parseMoney } from '@/utils/format-currency';
import { formatHoursAndMinutes } from '@/utils/format-hours';

interface CashFlowInsightsCardProps {
  cashFlow: CashFlowInsight;
}

export function CashFlowInsightsCard({ cashFlow }: CashFlowInsightsCardProps) {
  const isAtRisk = cashFlow.status === CASH_FLOW_STATUS.AT_RISK;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">
        AI Insights & Forecast
      </h2>

      {isAtRisk && cashFlow.alert ? (
        <div className="mb-4 rounded-2xl border border-red-100 bg-red-50 p-4 text-red-500">
          <p className="font-semibold">Cash-Flow Risk Alert</p>
          <p className="mt-1 text-sm">
            Projected deficit:{' '}
            <span className="font-medium">
              {formatUah(parseMoney(cashFlow.alert.projectedDeficit))}
            </span>
          </p>
          <p className="mt-1 text-sm">
            Recommended emergency daily limit:{' '}
            <span className="font-medium">
              {formatUah(parseMoney(cashFlow.alert.emergencyDailyLimitMoney))} (
              {formatHoursAndMinutes(cashFlow.alert.emergencyDailyLimitHours)})
            </span>
          </p>
        </div>
      ) : cashFlow.insight ? (
        <div className="mb-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-emerald-700">
          <p className="text-sm leading-relaxed">{cashFlow.insight.message}</p>
        </div>
      ) : null}

      <PredictiveTimeline cashFlow={cashFlow} />
    </section>
  );
}
