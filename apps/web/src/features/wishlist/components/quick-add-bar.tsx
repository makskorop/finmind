import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button/button';
import { Input } from '@/components/ui/input/input';
import { FormField } from '@/components/ui/form/form-field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select/select';
import { cn } from '@/lib/cn';
import { Plus } from 'lucide-react';

const wishlistSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  price: z.coerce.number().min(0.01, 'Price must be greater than 0'),
  coolingOffHours: z.coerce.number().min(24).max(74),
});

type WishlistFormValues = z.infer<typeof wishlistSchema>;

interface QuickAddBarProps {
  onSubmit: (data: WishlistFormValues) => void;
  isSubmitting?: boolean;
  className?: string;
}

export function QuickAddBar({ onSubmit, isSubmitting, className }: QuickAddBarProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(wishlistSchema),
    defaultValues: {
      title: '',
      price: undefined as unknown as number,
      coolingOffHours: 48,
    },
  });

  const onSubmitForm = (data: WishlistFormValues) => {
    onSubmit(data);
    reset();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmitForm)}
      className={cn(
        'flex flex-col md:flex-row items-stretch md:items-end gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm w-full',
        className
      )}
    >
      <FormField
        label="Item Name"
        htmlFor="title"
        error={errors.title?.message}
        className="flex-1 w-full md:w-auto"
      >
        <Input
          id="title"
          {...register('title')}
          placeholder="What do you want to buy?"
          className="w-full bg-slate-50 border-slate-200"
        />
      </FormField>

      <FormField
        label="Price"
        htmlFor="price"
        error={errors.price?.message}
        className="w-full md:w-36"
      >
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">₴</span>
          <Input
            id="price"
            {...register('price')}
            type="number"
            step="0.01"
            inputMode="decimal"
            placeholder="0.00"
            className="w-full pl-7 bg-slate-50 border-slate-200"
          />
        </div>
      </FormField>

      <FormField
        label="Cooling-off Period"
        htmlFor="coolingOffHours"
        error={errors.coolingOffHours?.message}
        className="w-full md:w-48"
      >
        <Controller
          name="coolingOffHours"
          control={control}
          render={({ field }) => (
            <Select
              onValueChange={(val) => field.onChange(parseInt(val, 10))}
              value={field.value?.toString()}
            >
              <SelectTrigger id="coolingOffHours" className="w-full bg-slate-50 border-slate-200">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24">24 Hours (1 Day)</SelectItem>
                <SelectItem value="48">48 Hours (2 Days)</SelectItem>
                <SelectItem value="72">72 Hours (3 Days)</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
      </FormField>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full md:w-auto shrink-0 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm px-6 h-11"
      >
        {isSubmitting ? (
          <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
        ) : (
          <>
            <Plus className="w-4 h-4 mr-2" />
            Add Wish
          </>
        )}
      </Button>
    </form>
  );
}
