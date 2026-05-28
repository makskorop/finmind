import { useState } from 'react';
import { TransactionType } from '@finmind/shared-types';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { Edit2, Trash2, X } from 'lucide-react';
import { PageCard } from '@/components/layout/page-card';
import { Button } from '@/components/ui/button/button';
import { Label } from '@/components/ui/input/label';
import { DatePicker } from '@/components/ui/date-picker/date-picker';
import { Combobox } from '@/components/ui/select/combobox';
import { TransactionModal } from '@/components/layout/transaction-modal';
import { useDebounce } from '@/hooks/use-debounce';
import { apiClient } from '@/lib/api-client';

const fetchTransactions = async (filters: any) => {
  const params = new URLSearchParams();
  if (filters.type) params.append('type', filters.type);
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.categories?.length > 0) {
    filters.categories.forEach((c: string) => params.append('categories', c));
  }
  const res = await apiClient.get('/transactions', { params });
  return res.data;
};

const deleteTransaction = async (id: string) => {
  await apiClient.delete(`/transactions/${id}`);
};

const predefinedCategories = ['Food', 'Cafe', 'Transport', 'Entertainment', 'Health', 'Other'];

const COLORS = ['#2563EB', '#0EA5E9', '#059669', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#64748B'];

export function AnalyticsPage() {
  const queryClient = useQueryClient();
  const [filterType, setFilterType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);

  const debouncedFilterType = useDebounce(filterType, 500);
  const debouncedStartDate = useDebounce(startDate, 500);
  const debouncedEndDate = useDebounce(endDate, 500);
  const debouncedCategories = useDebounce(categories, 500);

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions', debouncedFilterType, debouncedStartDate, debouncedEndDate, debouncedCategories],
    queryFn: () => fetchTransactions({ type: debouncedFilterType, startDate: debouncedStartDate, endDate: debouncedEndDate, categories: debouncedCategories }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['transactions'] }),
  });

  // Calculate Pie Chart Data
  const categoryData = transactions.reduce((acc: any, t: any) => {
    const amount = Number(t.amount);
    const cat = t.category;
    if (!acc[cat]) {
      acc[cat] = { name: cat, value: 0 };
    }
    acc[cat].value += amount;
    return acc;
  }, {});
  const chartData = Object.values(categoryData).sort((a: any, b: any) => b.value - a.value);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-6 max-md:grid-cols-1">
        {/* Left Card: Pie Chart */}
        <PageCard title="Category Breakdown">
          <div className="flex h-64 items-center justify-center">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {chartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value: any) => `₴${Number(value).toFixed(2)}`} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-500">No data for selected filters.</p>
            )}
          </div>
        </PageCard>

        {/* Right Card: Filter Dashboard */}
        <PageCard title="Filters">
          <div className="flex flex-col gap-4">
            <div className="flex rounded-lg bg-slate-100 p-1">
              <button
                className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
                  filterType === TransactionType.EXPENSE ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
                onClick={() => setFilterType(TransactionType.EXPENSE)}
              >
                Expenses
              </button>
              <button
                className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
                  filterType === TransactionType.INCOME ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
                onClick={() => setFilterType(TransactionType.INCOME)}
              >
                Incomes
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Start Date</Label>
                <DatePicker value={startDate} onChange={setStartDate} />
              </div>
              <div className="flex flex-col gap-2">
                <Label>End Date</Label>
                <DatePicker value={endDate} onChange={setEndDate} />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Categories</Label>
              <Combobox
                options={predefinedCategories}
                value=""
                onChange={(val) => {
                  if (val.trim()) {
                    setCategories((prev) => (prev.includes(val) ? prev : [...prev, val]));
                  }
                }}
                selectOnlyOnConfirm={true}
                placeholder="Type or select categories to filter..."
              />
              {categories.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {categories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700"
                    >
                      {cat}
                      <button
                        type="button"
                        onClick={() => setCategories((prev) => prev.filter((c) => c !== cat))}
                        className="text-blue-500 hover:text-blue-700 focus:outline-none cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </PageCard>
      </div>

      {/* Bottom Feed */}
      <div className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
        <h2 className="text-xl font-semibold text-slate-900">Transaction Feed</h2>
        <div className="flex flex-col gap-3">
          {isLoading ? (
            <p className="text-slate-500">Loading...</p>
          ) : transactions.length === 0 ? (
            <p className="text-slate-500">No transactions found.</p>
          ) : (
            transactions.map((t: any) => (
              <div key={t.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-4 hover:bg-slate-50">
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-900">{t.name}</span>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {t.category}
                    </span>
                    <span>• {new Date(t.date).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-end">
                    <span className={`font-semibold ${t.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-slate-900'}`}>
                      {t.type === TransactionType.INCOME ? '+' : '-'}₴{Number(t.amount).toFixed(2)}
                    </span>
                    {t.type === TransactionType.EXPENSE && t.hoursValue && Number(t.hoursValue) > 0 && (
                      <span className="text-xs font-medium text-blue-600">
                        {Number(t.hoursValue).toFixed(1)}h
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:text-blue-600"
                      onClick={() => setEditingTransaction(t)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:text-red-600"
                      onClick={() => deleteMutation.mutate(t.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <TransactionModal
        isOpen={!!editingTransaction}
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
      />
    </div>
  );
}
