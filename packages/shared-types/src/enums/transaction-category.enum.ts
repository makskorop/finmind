export const TransactionCategory = {
  FOOD: 'FOOD',
  CAFE: 'CAFE',
  TRANSPORT: 'TRANSPORT',
  ENTERTAINMENT: 'ENTERTAINMENT',
  HEALTH: 'HEALTH',
  FORCE_MAJEURE: 'FORCE_MAJEURE',
  OTHER: 'OTHER',
} as const;

export type TransactionCategory =
  | (typeof TransactionCategory)[keyof typeof TransactionCategory]
  | (string & {});

