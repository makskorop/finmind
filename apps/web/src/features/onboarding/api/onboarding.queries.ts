import { useMutation } from '@tanstack/react-query';
import type { CompleteOnboardingPayload, UserPublic } from '@finmind/shared-types';
import { apiClient } from '@/lib/api-client';

export function useCompleteOnboardingMutation() {
  return useMutation({
    mutationFn: (payload: CompleteOnboardingPayload) =>
      apiClient.post<UserPublic>('/users/onboarding', payload).then((r) => r.data),
    retry: 0,
  });
}
