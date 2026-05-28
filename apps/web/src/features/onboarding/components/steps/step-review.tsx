import { useWatch, type UseFormReturn } from 'react-hook-form';
import { computeHourlyRate } from '@finmind/shared-types';
import { Button } from '@/components/ui/button/button';
import type { OnboardingFormValues } from '@/types/forms/onboarding.form';
import { CATEGORY_LABELS, formatUah } from '../../utils/format-onboarding';

interface StepReviewProps {
  form: UseFormReturn<OnboardingFormValues>;
  isSubmitting: boolean;
}

export function StepReview({ form, isSubmitting }: StepReviewProps) {
  const { control } = form;

  const [
    monthlyIncome,
    recurringExpenses,
    savingsGoal,
    workDaysPerMonth,
    hoursPerDay,
  ] = useWatch({
    control,
    name: [
      'monthlyIncome',
      'recurringExpenses',
      'savingsGoal',
      'workDaysPerMonth',
      'hoursPerDay',
    ],
  });

  const hourlyRate = computeHourlyRate(
    Number(monthlyIncome) || 0,
    Number(workDaysPerMonth) || 0,
    Number(hoursPerDay) || 0,
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1 text-center">
        <h2 className="text-2xl font-semibold text-slate-900">
          Master Review & Blueprint
        </h2>
        <p className="text-sm text-slate-500">
          Confirm your parameters to generate your financial blueprint.
        </p>
      </div>

      <div className="flex flex-col gap-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 md:p-8">
        {/* Income & Savings */}
        <div className="grid grid-cols-2 gap-4 md:gap-8">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Net Income
            </span>
            <span className="text-lg font-semibold text-slate-900">
              {formatUah(Number(monthlyIncome) || 0)}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Savings Goal
            </span>
            <span className="text-lg font-semibold text-emerald-600">
              {formatUah(Number(savingsGoal) || 0)}
            </span>
          </div>
        </div>

        {/* Expenses */}
        <div className="flex flex-col gap-2 border-t border-slate-200 pt-6">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">
            Fixed Expenses
          </span>
          {recurringExpenses && recurringExpenses.length > 0 ? (
            <div className="flex flex-col gap-3">
              {recurringExpenses.map((expense, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-900">
                      {expense.name || 'Unnamed'}
                    </span>
                    <span className="rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-600">
                      {CATEGORY_LABELS[expense.category as keyof typeof CATEGORY_LABELS] || expense.category}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    {formatUah(Number(expense.monthlyAmount) || 0)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No fixed expenses added.</p>
          )}
        </div>

        {/* Schedule & Time Value */}
        <div className="grid grid-cols-2 gap-4 md:gap-8 border-t border-slate-200 pt-6">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Work Schedule
            </span>
            <span className="text-sm font-medium text-slate-900">
              {workDaysPerMonth} days / {hoursPerDay} hours
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Time Value
            </span>
            <span className="text-sm font-semibold text-blue-600">
              {formatUah(hourlyRate)} / hr
            </span>
          </div>
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full h-14 text-base rounded-2xl"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Generating Blueprint...' : 'Confirm & Unlock FinMind'}
      </Button>
    </div>
  );
}
