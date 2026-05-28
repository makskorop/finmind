import { ArrowRight, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button/button';

interface OnboardingNavProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onBack: () => void;
  isSubmitting: boolean;
}

export function OnboardingNav({
  currentStep,
  totalSteps,
  onNext,
  onBack,
  isSubmitting,
}: OnboardingNavProps) {
  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === totalSteps;

  return (
    <div className="mt-8 flex items-center justify-between">
      {/* Back button (invisible on step 1 to maintain flex layout) */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onBack}
        disabled={isFirstStep || isSubmitting}
        className={isFirstStep ? 'invisible' : 'text-slate-500'}
        aria-label="Go back"
      >
        <ChevronLeft className="h-6 w-6" />
      </Button>

      {/* Next button (hidden on last step, replaced by the review CTA) */}
      {!isLastStep && (
        <Button
          type="button"
          variant="primary"
          size="icon"
          onClick={onNext}
          disabled={isSubmitting}
          className="h-12 w-12 rounded-2xl bg-blue-600 hover:bg-blue-700"
          aria-label="Continue to next step"
        >
          <ArrowRight className="h-5 w-5" />
        </Button>
      )}
    </div>
  );
}
