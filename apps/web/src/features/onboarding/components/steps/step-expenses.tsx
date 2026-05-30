import { Plus, Trash2 } from 'lucide-react';
import { useFieldArray, Controller, type UseFormReturn } from 'react-hook-form';
import { RecurringExpenseCategory } from '@finmind/shared-types';
import { Button } from '@/components/ui/button/button';
import { Input } from '@/components/ui/input/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select/select';
import type { OnboardingFormValues } from '@/types/forms/onboarding.form';
import { CATEGORY_LABELS } from '../../utils/format-onboarding';

interface StepExpensesProps {
  form: UseFormReturn<OnboardingFormValues>;
}

export function StepExpenses({ form }: StepExpensesProps) {
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'recurringExpenses',
  });

  function addRow() {
    append({
      name: '',
      category: RecurringExpenseCategory.OTHER,
      monthlyAmount: undefined as unknown as number,
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold text-slate-900">
          Non-negotiable monthly commitments
        </h2>
        <p className="text-sm text-slate-500">
          Fixed obligations that come out of your income every month. Skip if you have none.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {/* Desktop header */}
        {fields.length > 0 && (
          <div className="hidden md:grid grid-cols-[1fr_160px_140px_40px] gap-3 px-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Expense name</span>
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Category</span>
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Monthly (UAH)</span>
            <span />
          </div>
        )}

        {fields.map((field, index) => {
          const rowErrors = errors.recurringExpenses?.[index];
          return (
            <div
              key={field.id}
              className="relative flex flex-col gap-3 rounded-2xl border border-slate-200 p-4 md:grid md:grid-cols-[1fr_160px_140px_40px] md:gap-3 md:items-start md:border-none md:p-0 md:rounded-none"
            >
              {/* Mobile Card Header */}
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 md:hidden">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Expense #{index + 1}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  aria-label="Remove expense"
                  className="text-slate-400 hover:text-red-500 -mr-2 h-8 w-8"
                  onClick={() => remove(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              {/* 1. Expense Name */}
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`recurringExpenses.${index}.name`}
                  className="text-xs font-medium text-slate-500 md:hidden"
                >
                  Expense name
                </label>
                <Input
                  id={`recurringExpenses.${index}.name`}
                  placeholder="e.g. Apartment rent"
                  {...register(`recurringExpenses.${index}.name`)}
                />
                {rowErrors?.name && (
                  <p className="text-xs text-red-500" role="alert">{rowErrors.name.message}</p>
                )}
              </div>

              {/* 2. Category Select */}
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`recurringExpenses.${index}.category`}
                  className="text-xs font-medium text-slate-500 md:hidden"
                >
                  Category
                </label>
                <Controller
                  control={control}
                  name={`recurringExpenses.${index}.category`}
                  render={({ field: selectField }) => (
                    <Select
                      value={selectField.value}
                      onValueChange={selectField.onChange}
                    >
                      <SelectTrigger id={`recurringExpenses.${index}.category`}>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(RecurringExpenseCategory).map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {CATEGORY_LABELS[cat]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* 3. Monthly Amount */}
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`recurringExpenses.${index}.monthlyAmount`}
                  className="text-xs font-medium text-slate-500 md:hidden"
                >
                  Monthly amount (UAH)
                </label>
                <div className="relative">
                  <Input
                    id={`recurringExpenses.${index}.monthlyAmount`}
                    type="number"
                    inputMode="decimal"
                    placeholder="0.00"
                    className="pr-14"
                    {...register(`recurringExpenses.${index}.monthlyAmount`, { valueAsNumber: true })}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">UAH</span>
                </div>
                {rowErrors?.monthlyAmount && (
                  <p className="text-xs text-red-500" role="alert">{rowErrors.monthlyAmount.message}</p>
                )}
              </div>

              {/* 4. Desktop Delete Button */}
              <Button
                variant="ghost"
                size="icon"
                type="button"
                aria-label="Remove expense"
                className="hidden md:inline-flex md:static text-slate-400 hover:text-red-500 mt-0.5 shrink-0"
                onClick={() => remove(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          );
        })}

        {fields.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 py-8 text-center">
            <p className="text-sm text-slate-400">No fixed expenses added yet.</p>
            <p className="mt-1 text-xs text-slate-400">Click "Add expense" to get started, or proceed if you have none.</p>
          </div>
        )}

        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="self-start gap-2"
          onClick={addRow}
        >
          <Plus className="h-4 w-4" />
          Add expense
        </Button>
      </div>
    </div>
  );
}
