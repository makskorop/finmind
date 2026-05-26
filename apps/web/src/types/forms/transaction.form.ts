import type { CreateTransactionPayload } from '@finmind/shared-types';

export type TransactionFormValues = CreateTransactionPayload & {
  amountInput: string;
};
