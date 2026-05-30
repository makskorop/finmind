import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/use-auth';
import {
  ONBOARDING_STEP_FIELDS,
  onboardingFormSchema,
  toCompleteOnboardingPayload,
  type OnboardingFormValues,
} from '@/types/forms/onboarding.form';
import { useCompleteOnboardingMutation } from '../api/onboarding.queries';
import { useOnboardingWizard } from '../hooks/use-onboarding-wizard';
import { OnboardingNav } from './onboarding-nav';
import { OnboardingStepIndicators } from './onboarding-step-indicators';
import { StepExpenses } from './steps/step-expenses';
import { StepIncome } from './steps/step-income';
import { StepReview } from './steps/step-review';
import { StepSavings } from './steps/step-savings';
import { StepSchedule } from './steps/step-schedule';

const STEP_COMPONENTS: Record<number, React.FC<{ form: any; isSubmitting: boolean }>> = {
  1: StepIncome,
  2: StepExpenses,
  3: StepSavings,
  4: StepSchedule,
  5: StepReview,
};

export function OnboardingWizard() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const mutation = useCompleteOnboardingMutation();
  const { currentStep, goNext, goBack, totalSteps } = useOnboardingWizard();

  const form = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingFormSchema),
    mode: 'onTouched',
    defaultValues: {
      monthlyIncome: undefined as unknown as number,
      recurringExpenses: [],
      savingsGoal: undefined as unknown as number,
      workDaysPerMonth: 20,
      hoursPerDay: 8,
      savingsInputMode: 'amount',
      savingsPercent: undefined as unknown as number,
    },
  });

  const {
    handleSubmit,
    trigger,
    setError,
    formState: { isSubmitting },
  } = form;

  async function handleNext() {
    const fieldsToValidate = ONBOARDING_STEP_FIELDS[currentStep as keyof typeof ONBOARDING_STEP_FIELDS];
    
    // Only trigger validation for the fields in the current step
    const isStepValid = await trigger(fieldsToValidate);
    
    if (isStepValid) {
      goNext();
    }
  }

  function onSubmit(values: OnboardingFormValues) {
    const payload = toCompleteOnboardingPayload(values);

    mutation.mutate(payload, {
      onSuccess: (updatedUser) => {
        setUser(updatedUser);
        navigate('/dashboard', { replace: true });
      },
      onError: (err: any) => {
        // We use root.serverError to show a banner if needed, but in this 
        // specific case the mutation is likely failing due to 400 or 409
        setError('root.serverError', {
          message: err.message || 'An unexpected error occurred',
        });
      },
    });
  }

  const ActiveStepComponent = STEP_COMPONENTS[currentStep];

  return (
    <div className="w-full max-w-2xl px-4 md:px-0">
      <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-10 overflow-hidden">
        <div className="mb-6 flex justify-center">
          <img src="/logo.svg" alt="FinMind Logo" className="h-12 w-12" />
        </div>
        
        {form.formState.errors.root?.serverError && (
          <div className="mb-6 rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-600">
            {form.formState.errors.root.serverError.message}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {/* Step content wrapper with simple CSS transition classes */}
          <div className="transition-all duration-300">
            {ActiveStepComponent && (
              <ActiveStepComponent form={form} isSubmitting={isSubmitting || mutation.isPending} />
            )}
          </div>

          <OnboardingNav
            currentStep={currentStep}
            totalSteps={totalSteps}
            onNext={handleNext}
            onBack={goBack}
            isSubmitting={isSubmitting || mutation.isPending}
          />
        </form>
      </div>

      <div className="mt-6">
        <OnboardingStepIndicators currentStep={currentStep} totalSteps={totalSteps} />
      </div>
    </div>
  );
}
