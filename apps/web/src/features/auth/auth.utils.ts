import type { UserPublic } from '@finmind/shared-types';

export function isOnboardingComplete(user: UserPublic | null): boolean {
  if (!user) {
    return false;
  }

  return parseFloat(user.hourlyRate) > 0;
}

export function getPostAuthPath(user: UserPublic): string {
  return isOnboardingComplete(user) ? '/dashboard' : '/onboarding';
}
