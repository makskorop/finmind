import type { TransactionCategory } from '../enums/transaction-category.enum';
import type { TransactionType } from '../enums/transaction-type.enum';

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  name: string;
  category: TransactionCategory;
  amount: string;
  hoursValue: string | null;
  date: string;
  isForceMajeure: boolean;
  createdAt: string;
}
