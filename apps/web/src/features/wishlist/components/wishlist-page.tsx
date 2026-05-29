import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageCard } from '@/components/layout/page-card';
import { apiClient } from '@/lib/api-client';
import { WishlistStatus, type WishlistItem } from '@finmind/shared-types';
import { QuickAddBar } from './quick-add-bar';
import { WishlistRow } from './wishlist-row';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/cn';

export function WishlistPage() {
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const response = await apiClient.get<WishlistItem[]>('/wishlist');
      return response.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: { title: string; price: number; coolingOffHours: number }) => {
      const response = await apiClient.post<WishlistItem>('/wishlist', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, title, price }: { id: string; title: string; price: number }) => {
      const response = await apiClient.patch<WishlistItem>(`/wishlist/${id}`, { title, price });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: WishlistStatus }) => {
      const response = await apiClient.patch<WishlistItem>(`/wishlist/${id}/status`, { status });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/wishlist/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  const activeItems = items.filter(
    (item) => item.status !== WishlistStatus.ARCHIVED
  );
  const archivedItems = items.filter(
    (item) => item.status === WishlistStatus.ARCHIVED
  );

  const displayedItems = activeTab === 'active' ? activeItems : archivedItems;

  const handleFabClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      const input = document.querySelector('input[name="title"]') as HTMLInputElement;
      if (input) input.focus();
    }, 300);
  };

  return (
    <div className="relative pb-20 md:pb-0">
      <PageCard
        title="Wishlist Buffer"
        description="Mindful waiting zone. Items are locked until their cooling-off period expires."
      >
        <div className="flex flex-col gap-6">
          <QuickAddBar
            onSubmit={(data) => createMutation.mutate(data)}
            isSubmitting={createMutation.isPending}
          />

          <div className="flex bg-slate-100 p-1 rounded-xl w-full md:w-fit mx-auto md:mx-0">
            <button
              onClick={() => setActiveTab('active')}
              className={cn(
                'flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                activeTab === 'active'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              Active
            </button>
            <button
              onClick={() => setActiveTab('archived')}
              className={cn(
                'flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                activeTab === 'archived'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              Archived
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {isLoading ? (
              <div className="flex justify-center p-8 text-slate-400">Loading wishlist...</div>
            ) : displayedItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p>No {activeTab} items found.</p>
              </div>
            ) : (
              displayedItems.map((item) => (
                <WishlistRow
                  key={item.id}
                  item={item}
                  isActiveTab={activeTab === 'active'}
                  onUpdateStatus={(id, status) => updateStatusMutation.mutate({ id, status })}
                  onDelete={(id) => deleteMutation.mutate(id)}
                  onEditSave={(id, data) => updateMutation.mutate({ id, title: data.title, price: data.price })}
                />
              ))
            )}
          </div>
        </div>
      </PageCard>

      <button
        onClick={handleFabClick}
        className="fixed bottom-6 left-6 z-50 flex items-center justify-center w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 hover:-translate-y-1 transition-all duration-200 md:hidden"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}
