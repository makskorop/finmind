import { useState } from 'react';

const TOTAL_STEPS = 5;

export function useOnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(1);

  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === TOTAL_STEPS;

  function goNext() {
    if (!isLastStep) {
      setCurrentStep((s) => s + 1);
    }
  }

  function goBack() {
    if (!isFirstStep) {
      setCurrentStep((s) => s - 1);
    }
  }

  return { currentStep, isFirstStep, isLastStep, goNext, goBack, totalSteps: TOTAL_STEPS };
}
