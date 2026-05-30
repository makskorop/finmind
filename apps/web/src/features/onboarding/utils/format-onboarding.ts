import type { RecurringExpenseCategory } from '@finmind/shared-types';

export const CATEGORY_LABELS: Record<RecurringExpenseCategory, string> = {
  HOUSING: 'Housing',
  UTILITIES: 'Utilities',
  LOANS: 'Loans',
  SUBSCRIPTIONS: 'Subscriptions',
  OTHER: 'Other',
};

const uahFormatter = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
  currencyDisplay: 'code',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatUah(value: number): string {
  return uahFormatter.format(value);
}
