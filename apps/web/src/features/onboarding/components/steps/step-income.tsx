import { useEffect } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FormField } from '@/components/ui/form/form-field';
import { Input } from '@/components/ui/input/input';
import type { OnboardingFormValues } from '@/types/forms/onboarding.form';

interface StepIncomeProps {
  form: UseFormReturn<OnboardingFormValues>;
}

export function StepIncome({ form }: StepIncomeProps) {
  const { register, formState: { errors } } = form;

  useEffect(() => {
    const el = document.getElementById('monthlyIncome');
    el?.focus();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold text-slate-900">
          What is your expected net monthly income?
        </h2>
        <p className="text-sm text-slate-500">
          Enter your take-home pay — after taxes and deductions.
        </p>
      </div>

      <FormField
        label="Monthly net income"
        htmlFor="monthlyIncome"
        error={errors.monthlyIncome?.message}
      >
        <div className="relative">
          <Input
            id="monthlyIncome"
            type="number"
            inputMode="decimal"
            placeholder="0.00"
            className="pr-16 text-lg font-medium h-14"
            {...register('monthlyIncome', { valueAsNumber: true })}
          />
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
            UAH
          </span>
        </div>
      </FormField>
    </div>
  );
}
