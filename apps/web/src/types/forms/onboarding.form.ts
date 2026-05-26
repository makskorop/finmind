import type { CompleteOnboardingPayload } from '@finmind/shared-types';

export type OnboardingFormValues = CompleteOnboardingPayload & {
  hourlyRateInput?: string;
  monthlyIncomeInput?: string;
  savingsGoalInput?: string;
};
