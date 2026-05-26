import type { TransactionCategory } from '../enums/transaction-category.enum';
import type { TransactionType } from '../enums/transaction-type.enum';
import type { Transaction } from '../models/transaction.model';

export interface CreateTransactionPayload {
  type: TransactionType;
  name: string;
  category: TransactionCategory;
  amount: number;
  date?: string;
  isForceMajeure?: boolean;
}

export interface UpdateTransactionPayload {
  type?: TransactionType;
  name?: string;
  category?: TransactionCategory;
  amount?: number;
  date?: string;
  isForceMajeure?: boolean;
}

export interface PaginatedTransactionsResponse {
  items: Transaction[];
  total: number;
  page: number;
  pageSize: number;
}
