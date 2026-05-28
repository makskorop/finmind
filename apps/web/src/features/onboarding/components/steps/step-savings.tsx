import { type UseFormReturn, useWatch } from 'react-hook-form';
import { maxAllowedSavings, sumRecurringExpenses } from '@finmind/shared-types';
import { Button } from '@/components/ui/button/button';
import { FormField } from '@/components/ui/form/form-field';
import { Input } from '@/components/ui/input/input';
import type { OnboardingFormValues } from '@/types/forms/onboarding.form';
import { formatUah } from '../../utils/format-onboarding';

interface StepSavingsProps {
  form: UseFormReturn<OnboardingFormValues>;
}

export function StepSavings({ form }: StepSavingsProps) {
  const { register, setValue, watch, formState: { errors } } = form;

  const savingsInputMode = watch('savingsInputMode');

  const [monthlyIncome, recurringExpenses, savingsPercent] = useWatch({
    control: form.control,
    name: ['monthlyIncome', 'recurringExpenses', 'savingsPercent'],
  });

  const fixedTotal = sumRecurringExpenses(
    (recurringExpenses ?? []).map((e) => ({ monthlyAmount: Number(e.monthlyAmount) || 0 })),
  );
  const cap = maxAllowedSavings(Number(monthlyIncome) || 0, fixedTotal);

  function handleModeSwitch(mode: 'amount' | 'percent') {
    setValue('savingsInputMode', mode);
    if (mode === 'percent') {
      const pct = Number(savingsPercent) || 0;
      setValue('savingsGoal', Math.min((Number(monthlyIncome) || 0) * pct / 100, cap));
    }
  }

  function handlePercentChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    if (val === '') {
      setValue('savingsPercent', undefined as unknown as number);
      setValue('savingsGoal', 0);
      return;
    }

    let pct = parseFloat(val);
    if (!isNaN(pct)) {
      if (pct < 0) pct = 0;
      if (pct > 100) pct = 100;
      
      setValue('savingsPercent', pct);
      const derived = Math.min((Number(monthlyIncome) || 0) * pct / 100, cap);
      setValue('savingsGoal', parseFloat(derived.toFixed(2)));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold text-slate-900">
          How much would you like to set aside into savings?
        </h2>
        <p className="text-sm text-slate-500">
          Your Financial Fortress — securely set aside each month.
        </p>
      </div>

      {/* Mode toggle */}
      <div className="flex gap-0 self-start rounded-2xl border border-slate-200 bg-slate-50 p-1">
        <Button
          type="button"
          size="sm"
          variant={savingsInputMode === 'amount' ? 'primary' : 'ghost'}
          onClick={() => handleModeSwitch('amount')}
          className="rounded-xl px-4"
        >
          UAH
        </Button>
        <Button
          type="button"
          size="sm"
          variant={savingsInputMode === 'percent' ? 'primary' : 'ghost'}
          onClick={() => handleModeSwitch('percent')}
          className="rounded-xl px-4"
        >
          %
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        {savingsInputMode === 'percent' ? (
          <div className="flex gap-4 items-end">
            {/* Percentage Input (fixed width w-36) */}
            <div className="w-36 shrink-0">
              <FormField
                label="Percentage"
                htmlFor="savingsPercent"
                error={errors.savingsPercent?.message}
              >
                <div className="relative">
                  <Input
                    id="savingsPercent"
                    type="number"
                    inputMode="decimal"
                    placeholder="0"
                    min={0}
                    max={100}
                    className="pr-10 text-lg font-medium h-14"
                    value={savingsPercent ?? ''}
                    onChange={handlePercentChange}
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">%</span>
                </div>
              </FormField>
            </div>

            {/* Calculated UAH Input (takes remaining width, completely unclickable) */}
            <div className="flex-1">
              <FormField
                label="Equivalent monthly savings"
                htmlFor="savingsGoal"
                error={errors.savingsGoal?.message}
              >
                <div className="relative">
                  <Input
                    id="savingsGoal"
                    type="number"
                    inputMode="decimal"
                    placeholder="0.00"
                    readOnly
                    tabIndex={-1}
                    className="pr-16 text-lg font-medium h-14 bg-slate-50 text-slate-500 pointer-events-none select-none"
                    {...register('savingsGoal', { valueAsNumber: true })}
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
                    UAH
                  </span>
                </div>
              </FormField>
            </div>
          </div>
        ) : (
          <FormField
            label="Monthly savings goal"
            htmlFor="savingsGoal"
            error={errors.savingsGoal?.message}
          >
            <div className="relative">
              <Input
                id="savingsGoal"
                type="number"
                inputMode="decimal"
                placeholder="0.00"
                className="pr-16 text-lg font-medium h-14"
                {...register('savingsGoal', { valueAsNumber: true })}
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
                UAH
              </span>
            </div>
          </FormField>
        )}

        <p className="text-xs text-slate-500">
          Maximum allowed:{' '}
          <span className="font-semibold text-slate-700">{formatUah(cap)}</span>
          {' '}(income − fixed expenses)
        </p>
      </div>
    </div>
  );
}
