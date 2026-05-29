import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/features/auth/use-auth';
import type { UpdateProfileFormData, UserPublic } from '@finmind/shared-types';

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  const { setUser } = useAuth();

  return useMutation({
    mutationFn: (payload: UpdateProfileFormData) =>
      apiClient.patch<UserPublic>('/users/profile', payload),
    onSuccess: (response) => {
      setUser(response.data);
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });
}
