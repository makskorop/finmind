import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button/button';
import { Input } from '@/components/ui/input/input';
import { FormField } from '@/components/ui/form/form-field';
import { useAuth } from '@/features/auth/use-auth';
import { useUpdateProfileMutation } from '../api/profile.queries';
import { updateProfileSchema, type UpdateProfileFormData } from '@finmind/shared-types';

export function ProfilePage() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const mutation = useUpdateProfileMutation();

  const initialMonthlyIncome = user?.monthlyIncome ? Number(user.monthlyIncome) : 0;
  const initialHourlyRate = user?.hourlyRate ? Number(user.hourlyRate) : 0;

  let initialDays = 22;
  let initialHours = 8;
  if (initialMonthlyIncome > 0 && initialHourlyRate > 0) {
    const totalHours = initialMonthlyIncome / initialHourlyRate;
    if (totalHours > 0) {
      initialDays = Math.round(totalHours / 8) || 22;
      initialHours = Number((totalHours / initialDays).toFixed(2));
    }
  }

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      password: '',
      confirmPassword: '',
      monthlyIncome: initialMonthlyIncome || undefined,
      savingsGoal: user?.savingsGoal ? Number(user.savingsGoal) : undefined,
      workDaysPerMonth: initialDays,
      hoursPerDay: initialHours,
    },
  });

  const watchMonthlyIncome = useWatch({ control, name: 'monthlyIncome' }) || 0;
  const watchWorkDays = useWatch({ control, name: 'workDaysPerMonth' }) || initialDays;
  const watchHours = useWatch({ control, name: 'hoursPerDay' }) || initialHours;

  const calculatedHourlyRate =
    watchWorkDays > 0 && watchHours > 0
      ? (watchMonthlyIncome / (watchWorkDays * watchHours)).toFixed(2)
      : '0.00';

  const initials = user?.fullName?.charAt(0).toUpperCase() || 'U';

  function onSubmit(data: UpdateProfileFormData) {
    const payload = {
      ...data,
      hourlyRate: Number(calculatedHourlyRate),
    };

    if (!payload.password || payload.password.trim() === '') {
      delete payload.password;
    }
    delete payload.confirmPassword;

    mutation.mutate(payload, {
      onSuccess: () => {
        setIsEditing(false);
        reset({
          fullName: data.fullName,
          password: '',
          confirmPassword: '',
          monthlyIncome: data.monthlyIncome,
          savingsGoal: data.savingsGoal,
          workDaysPerMonth: data.workDaysPerMonth,
          hoursPerDay: data.hoursPerDay,
        });
      },
    });
  }

  function handleCancel() {
    setIsEditing(false);
    reset();
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold text-slate-900 md:text-3xl">My Profile</h1>
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        {isEditing ? (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-semibold text-blue-700">
                  {initials}
                </div>
                <div className="flex flex-col">
                  <span className="font-medium text-slate-900">{user?.fullName}</span>
                  <div className="flex items-center gap-1.5 text-sm text-slate-500">
                    {user?.email}
                    <Lock className="h-3 w-3" />
                  </div>
                </div>
              </div>
            </div>

            <FormField label="Full name" htmlFor="fullName" error={errors.fullName?.message}>
              <Input id="fullName" {...register('fullName')} />
            </FormField>

            <FormField label="Password" htmlFor="password" error={errors.password?.message}>
              <Input id="password" type="password" {...register('password')} />
            </FormField>

            <FormField
              label="Confirm Password"
              htmlFor="confirmPassword"
              error={errors.confirmPassword?.message}
            >
              <Input id="confirmPassword" type="password" {...register('confirmPassword')} />
            </FormField>

            <FormField label="Monthly Income (₴)" htmlFor="monthlyIncome" error={errors.monthlyIncome?.message}>
              <Input id="monthlyIncome" type="number" step="0.01" {...register('monthlyIncome', { valueAsNumber: true })} />
            </FormField>

            <FormField label="Savings Goal (₴)" htmlFor="savingsGoal" error={errors.savingsGoal?.message}>
              <Input id="savingsGoal" type="number" step="0.01" {...register('savingsGoal', { valueAsNumber: true })} />
            </FormField>

            <div className="grid grid-cols-2 gap-4">
              <FormField label="Days per month" htmlFor="workDaysPerMonth" error={errors.workDaysPerMonth?.message}>
                <Input id="workDaysPerMonth" type="number" {...register('workDaysPerMonth', { valueAsNumber: true })} />
              </FormField>
              <FormField label="Hours per day" htmlFor="hoursPerDay" error={errors.hoursPerDay?.message}>
                <Input id="hoursPerDay" type="number" step="0.5" {...register('hoursPerDay', { valueAsNumber: true })} />
              </FormField>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl bg-blue-50/50 p-4 border border-blue-100">
              <span className="text-sm font-medium text-blue-900/60">Calculated Hourly Rate</span>
              <span className="text-3xl font-semibold text-blue-600">
                ₴{calculatedHourlyRate}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-3">
              <Button type="button" variant="ghost" onClick={handleCancel} disabled={isSubmitting} className="flex-1 rounded-xl">
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="flex-1 rounded-xl bg-blue-600 text-white hover:bg-blue-700">
                {isSubmitting ? 'Updating...' : 'Update'}
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-semibold text-blue-700">
                  {initials}
                </div>
                <div className="flex flex-col">
                  <span className="font-medium text-slate-900">{user?.fullName}</span>
                  <div className="flex items-center gap-1.5 text-sm text-slate-500">
                    {user?.email}
                    <Lock className="h-3 w-3" />
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsEditing(true)}
                className="rounded-full p-2 text-blue-600 transition-colors hover:bg-blue-50"
                aria-label="Edit profile"
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-8 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-500">Full name</span>
                <div className="flex min-h-[44px] items-center rounded-2xl bg-slate-50 px-3 text-sm text-slate-900 border border-slate-100">
                  {user?.fullName}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-500">Password</span>
                <div className="flex min-h-[44px] items-center justify-between rounded-2xl bg-slate-50 px-3 border border-slate-100">
                  <span className="text-xl tracking-widest text-slate-900 mt-2">••••••••</span>
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-500">Monthly Income</span>
                <div className="flex min-h-[44px] items-center rounded-2xl bg-slate-50 px-3 text-sm text-slate-900 border border-slate-100">
                  ₴{user?.monthlyIncome}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-500">Savings Goal</span>
                <div className="flex min-h-[44px] items-center rounded-2xl bg-slate-50 px-3 text-sm text-slate-900 border border-slate-100">
                  ₴{user?.savingsGoal}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-500">Hourly Rate</span>
                <div className="flex min-h-[44px] items-center rounded-2xl bg-blue-50 px-3 border border-blue-100">
                  <span className="text-xl font-semibold text-blue-600">₴{user?.hourlyRate}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
