import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { NotificationDto } from '@finmind/shared-types';

export const notificationKeys = {
  all: () => ['notifications'] as const,
  lists: () => [...notificationKeys.all(), 'list'] as const,
  unreadCount: () => [...notificationKeys.all(), 'unreadCount'] as const,
} as const;

export function useNotificationsQuery() {
  return useQuery({
    queryKey: notificationKeys.lists(),
    queryFn: () => apiClient.get<NotificationDto[]>('/notifications').then(res => res.data),
    staleTime: 30_000,
  });
}

export function useUnreadCountQuery() {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: () => apiClient.get<{ count: number }>('/notifications/unread-count').then(res => res.data),
    refetchInterval: 10_000, // Poll every 10 seconds for real-time feel
  });
}

export function useMarkAsReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.patch<NotificationDto>(`/notifications/${id}/read`).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all() });
    },
  });
}

export function useMarkAllAsReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiClient.patch<{ success: boolean }>('/notifications/read-all').then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all() });
    },
  });
}
