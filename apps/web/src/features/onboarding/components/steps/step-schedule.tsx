import { useWatch, type UseFormReturn } from 'react-hook-form';
import { computeHourlyRate } from '@finmind/shared-types';
import { FormField } from '@/components/ui/form/form-field';
import { Input } from '@/components/ui/input/input';
import type { OnboardingFormValues } from '@/types/forms/onboarding.form';
import { formatUah } from '../../utils/format-onboarding';

interface StepScheduleProps {
  form: UseFormReturn<OnboardingFormValues>;
}

export function StepSchedule({ form }: StepScheduleProps) {
  const { register, control, formState: { errors } } = form;

  const [monthlyIncome, workDaysPerMonth, hoursPerDay] = useWatch({
    control,
    name: ['monthlyIncome', 'workDaysPerMonth', 'hoursPerDay'],
  });

  const hourlyRate = computeHourlyRate(
    Number(monthlyIncome) || 0,
    Number(workDaysPerMonth) || 0,
    Number(hoursPerDay) || 0,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold text-slate-900">
          Configure your active work schedule
        </h2>
        <p className="text-sm text-slate-500">
          We use this to calculate your real time-value conversion rate.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="Working days per month"
            htmlFor="workDaysPerMonth"
            error={errors.workDaysPerMonth?.message}
            labelClassName="min-h-[40px] md:min-h-0"
          >
            <Input
              id="workDaysPerMonth"
              type="number"
              inputMode="numeric"
              placeholder="20"
              {...register('workDaysPerMonth', { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Working hours per day"
            htmlFor="hoursPerDay"
            error={errors.hoursPerDay?.message}
            labelClassName="min-h-[40px] md:min-h-0"
          >
            <Input
              id="hoursPerDay"
              type="number"
              inputMode="numeric"
              placeholder="8"
              {...register('hoursPerDay', { valueAsNumber: true })}
            />
          </FormField>
        </div>

        {/* Live badge accent */}
        <div className="mt-4 flex flex-col items-center justify-center gap-2 rounded-2xl bg-slate-50 py-6 border border-slate-200">
          <span className="text-sm font-medium text-slate-500">
            Your estimated working time-value
          </span>
          <span className="text-3xl font-bold text-blue-600">
            {formatUah(hourlyRate)} <span className="text-lg font-medium text-slate-400">/ hour</span>
          </span>
        </div>
      </div>
    </div>
  );
}
