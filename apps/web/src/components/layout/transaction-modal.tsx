import { useEffect, useRef } from 'react';
import { TransactionType } from '@finmind/shared-types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button/button';
import { Input } from '@/components/ui/input/input';
import { Label } from '@/components/ui/input/label';
import { Combobox } from '@/components/ui/select/combobox';
import { DatePicker } from '@/components/ui/date-picker/date-picker';
import { Checkbox } from '@/components/ui/checkbox/checkbox';
import { useAuth } from '@/features/auth/use-auth';
import { dashboardKeys } from '@/features/dashboard/api/dashboard.queries';
import { apiClient } from '@/lib/api-client';


const formSchema = z.object({
  type: z.nativeEnum(TransactionType),
  name: z.string().min(1, 'Name is required').max(255),
  category: z.string().min(1, 'Category is required'),
  amountInput: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: 'Amount must be greater than 0',
  }),
  date: z.string().min(1, 'Date is required'),
  isForceMajeure: z.boolean(),
});

type FormValues = z.infer<typeof formSchema>;

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction?: any;
}

export function TransactionModal({ isOpen, onClose, transaction }: TransactionModalProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const amountInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: TransactionType.EXPENSE,
      name: '',
      category: '',
      amountInput: '',
      date: new Date().toISOString().split('T')[0],
      isForceMajeure: false,
    },
  });

  const amountStr = watch('amountInput');
  const type = watch('type');

  // Focus and pre-fill hook
  useEffect(() => {
    if (isOpen) {
      if (transaction) {
        reset({
          type: transaction.type,
          name: transaction.name,
          category: transaction.category || '',
          amountInput: String(transaction.amount),
          date: transaction.date,
          isForceMajeure: transaction.isForceMajeure || false,
        });
      } else {
        reset({
          type: TransactionType.EXPENSE,
          name: '',
          category: '',
          amountInput: '',
          date: new Date().toISOString().split('T')[0],
          isForceMajeure: false,
        });
      }
      setTimeout(() => {
        amountInputRef.current?.focus();
      }, 100);
    } else {
      reset();
    }
  }, [isOpen, transaction, reset]);

  const mutation = useMutation({
    mutationFn: async (payload: any) => {
      if (transaction?.id) {
        const res = await apiClient.patch(`/transactions/${transaction.id}`, payload);
        return res.data;
      } else {
        const res = await apiClient.post('/transactions', payload);
        return res.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all() });
      onClose();
    },
  });

  const onSubmit = (values: FormValues) => {
    const payload = {
      type: values.type,
      name: values.name,
      category: values.category,
      amount: Number(values.amountInput),
      date: values.date,
      isForceMajeure: values.isForceMajeure,
    };
    mutation.mutate(payload);
  };

  if (!isOpen) return null;

  // Time-Value Conversion Logic
  let timeValueText = null;
  const amountNum = Number(amountStr);
  if (user?.hourlyRate && !isNaN(amountNum) && amountNum > 0 && type === TransactionType.EXPENSE) {
    const hourlyRate = Number(user.hourlyRate);
    if (hourlyRate > 0) {
      const totalHours = amountNum / hourlyRate;
      const hours = Math.floor(totalHours);
      const minutes = Math.round((totalHours - hours) * 60);
      timeValueText = `This costs ${hours} hours and ${minutes} minutes of your life`;
    }
  }

  const predefinedCategories = ['Food', 'Cafe', 'Transport', 'Entertainment', 'Health', 'Other'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-500 hover:bg-slate-100"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="mb-6 text-2xl font-bold text-slate-900">{transaction ? 'Edit Transaction' : 'Add Transaction'}</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <div className="flex gap-4">
            <Label className="flex items-center gap-2">
              <input type="radio" value={TransactionType.EXPENSE} {...register('type')} />
              Expense
            </Label>
            <Label className="flex items-center gap-2">
              <input type="radio" value={TransactionType.INCOME} {...register('type')} />
              Income
            </Label>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="amountInput">Amount</Label>
            <Input
              id="amountInput"
              type="number"
              step="0.01"
              inputMode="decimal"
              placeholder="0.00"
              {...register('amountInput')}
              ref={(e) => {
                register('amountInput').ref(e);
                amountInputRef.current = e;
              }}
              className="text-lg"
            />
            {timeValueText && <p className="text-sm font-medium text-blue-600">{timeValueText}</p>}
            {errors.amountInput && <span className="text-sm text-red-500">{errors.amountInput.message}</span>}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Item / Merchant</Label>
            <Input id="name" placeholder="e.g. Groceries" {...register('name')} />
            {errors.name && <span className="text-sm text-red-500">{errors.name.message}</span>}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="category">Category</Label>
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Combobox
                  options={predefinedCategories}
                  value={field.value}
                  onChange={field.onChange}
                  ref={field.ref}
                  placeholder="Select or type a category..."
                />
              )}
            />
            {errors.category && <span className="text-sm text-red-500">{errors.category.message}</span>}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="date">Date</Label>
            <Controller
              name="date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {errors.date && <span className="text-sm text-red-500">{errors.date.message}</span>}
          </div>

          {type === TransactionType.EXPENSE && (
            <div className="flex items-center gap-2.5">
              <Controller
                name="isForceMajeure"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    id="isForceMajeure"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
              <Label htmlFor="isForceMajeure" className="text-sm font-semibold text-slate-700 cursor-pointer select-none">
                Unplanned Expense (Force Majeure)
              </Label>
            </div>
          )}

          <Button type="submit" disabled={isSubmitting} className="mt-2 w-full bg-blue-600 hover:bg-blue-700">
            {isSubmitting ? 'Saving...' : transaction ? 'Update Transaction' : 'Save Transaction'}
          </Button>
        </form>
      </div>
    </div>
  );
}
