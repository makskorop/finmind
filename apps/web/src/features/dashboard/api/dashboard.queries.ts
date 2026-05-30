import { useQuery } from '@tanstack/react-query';
import type { DashboardSnapshot } from '@finmind/shared-types';
import { apiClient } from '@/lib/api-client';

export const dashboardKeys = {
  all: () => ['dashboard'] as const,
};

async function fetchDashboard(): Promise<DashboardSnapshot> {
  const response = await apiClient.get<DashboardSnapshot>('/dashboard');
  return response.data;
}

export function useDashboardQuery() {
  return useQuery({
    queryKey: dashboardKeys.all(),
    queryFn: fetchDashboard,
    staleTime: 30_000,
  });
}
