import { z } from 'zod';
import { RecurringExpenseCategory, type CompleteOnboardingPayload } from '@finmind/shared-types';
import { maxAllowedSavings, sumRecurringExpenses } from '@finmind/shared-types';

// ─── Row schema for a single recurring expense entry ────────────────────────

export const recurringExpenseRowSchema = z.object({
  name: z.string().trim().min(1, 'Expense name is required'),
  category: z.enum(
    Object.values(RecurringExpenseCategory) as [string, ...string[]],
    { message: 'Select a category' },
  ),
  monthlyAmount: z
    .number({ message: 'Enter a valid amount' })
    .positive('Amount must be greater than 0'),
});

export type RecurringExpenseRowValues = z.infer<typeof recurringExpenseRowSchema>;

// ─── Per-step schemas ────────────────────────────────────────────────────────

export const onboardingStep1Schema = z.object({
  monthlyIncome: z
    .number({ message: 'Enter a valid income' })
    .positive('Monthly income must be greater than 0'),
});

export const onboardingStep2Schema = z.object({
  recurringExpenses: z.array(recurringExpenseRowSchema),
});

export const onboardingStep3Schema = z
  .object({
    monthlyIncome: z.number().positive(),
    recurringExpenses: z.array(recurringExpenseRowSchema),
    savingsGoal: z
      .number({ message: 'Enter a valid amount' })
      .min(0, 'Savings goal cannot be negative'),
  })
  .superRefine((data, ctx) => {
    const fixedTotal = sumRecurringExpenses(data.recurringExpenses);
    const max = maxAllowedSavings(data.monthlyIncome, fixedTotal);
    if (data.savingsGoal > max) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Savings goal cannot exceed ${max.toFixed(2)} UAH (your disposable income)`,
        path: ['savingsGoal'],
      });
    }
  });

export const onboardingStep4Schema = z.object({
  workDaysPerMonth: z
    .number({ message: 'Enter a valid number of days' })
    .int('Must be a whole number')
    .min(1, 'At least 1 day')
    .max(31, 'Cannot exceed 31 days'),
  hoursPerDay: z
    .number({ message: 'Enter a valid number of hours' })
    .int('Must be a whole number')
    .min(1, 'At least 1 hour')
    .max(24, 'Cannot exceed 24 hours'),
});

// ─── Full form schema ────────────────────────────────────────────────────────

export const onboardingFormSchema = z
  .object({
    // Step 1
    monthlyIncome: z
      .number({ message: 'Enter a valid income' })
      .positive('Monthly income must be greater than 0'),
    // Step 2
    recurringExpenses: z.array(recurringExpenseRowSchema),
    // Step 3
    savingsGoal: z
      .number({ message: 'Enter a valid amount' })
      .min(0, 'Savings goal cannot be negative'),
    // Step 4
    workDaysPerMonth: z
      .number({ message: 'Enter a valid number of days' })
      .int('Must be a whole number')
      .min(1, 'At least 1 day')
      .max(31, 'Cannot exceed 31 days'),
    hoursPerDay: z
      .number({ message: 'Enter a valid number of hours' })
      .int('Must be a whole number')
      .min(1, 'At least 1 hour')
      .max(24, 'Cannot exceed 24 hours'),
    // UI-only fields — not sent to the API
    savingsInputMode: z.enum(['amount', 'percent']),
    savingsPercent: z.number().min(0).max(100).optional(),
  })
  .superRefine((data, ctx) => {
    const fixedTotal = sumRecurringExpenses(data.recurringExpenses);
    const max = maxAllowedSavings(data.monthlyIncome, fixedTotal);
    if (data.savingsGoal > max) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Savings goal cannot exceed ${max.toFixed(2)} UAH (your disposable income)`,
        path: ['savingsGoal'],
      });
    }
  });

export type OnboardingFormValues = z.infer<typeof onboardingFormSchema>;

// ─── Step → fields map for trigger() calls ──────────────────────────────────

export const ONBOARDING_STEP_FIELDS = {
  1: ['monthlyIncome'] as const,
  2: ['recurringExpenses'] as const,
  3: ['savingsGoal'] as const,
  4: ['workDaysPerMonth', 'hoursPerDay'] as const,
  5: [] as const,
} satisfies Record<number, readonly (keyof OnboardingFormValues)[]>;

// ─── Payload mapper ──────────────────────────────────────────────────────────

export function toCompleteOnboardingPayload(
  v: OnboardingFormValues,
): CompleteOnboardingPayload {
  return {
    monthlyIncome: v.monthlyIncome,
    savingsGoal: v.savingsGoal,
    workDaysPerMonth: v.workDaysPerMonth,
    hoursPerDay: v.hoursPerDay,
    recurringExpenses: v.recurringExpenses.map((e) => ({
      name: e.name,
      category: e.category as (typeof RecurringExpenseCategory)[keyof typeof RecurringExpenseCategory],
      monthlyAmount: e.monthlyAmount,
    })),
  };
}
