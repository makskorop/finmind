export const RecurringExpenseCategory = {
  HOUSING: 'HOUSING',
  UTILITIES: 'UTILITIES',
  LOANS: 'LOANS',
  SUBSCRIPTIONS: 'SUBSCRIPTIONS',
  OTHER: 'OTHER',
} as const;

export type RecurringExpenseCategory =
  (typeof RecurringExpenseCategory)[keyof typeof RecurringExpenseCategory];
