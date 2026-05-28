import { cn } from '@/lib/cn';

interface OnboardingStepIndicatorsProps {
  currentStep: number;
  totalSteps: number;
  className?: string;
}

export function OnboardingStepIndicators({
  currentStep,
  totalSteps,
  className,
}: OnboardingStepIndicatorsProps) {
  return (
    <div className={cn('flex items-center justify-center gap-2', className)}>
      {Array.from({ length: totalSteps }).map((_, i) => {
        const stepIndex = i + 1;
        const isActive = currentStep === stepIndex;

        return (
          <span
            key={stepIndex}
            className={cn(
              'h-2 w-2 rounded-full transition-colors duration-300',
              isActive ? 'bg-blue-600' : 'bg-slate-200',
            )}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}
