import type {
  RecurringExpense as RecurringExpenseDto,
  Transaction as TransactionDto,
  UserPublic,
  WishlistItem as WishlistItemDto,
} from '@finmind/shared-types';
import { RecurringExpense } from '@/entities/recurring-expense.entity';
import { Transaction } from '@/entities/transaction.entity';
import { User } from '@/entities/user.entity';
import { WishlistItem } from '@/entities/wishlist-item.entity';

export function toUserPublic(user: User): UserPublic {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    monthlyIncome: user.monthlyIncome,
    savingsGoal: user.savingsGoal,
    hourlyRate: user.hourlyRate,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export function toRecurringExpense(
  expense: RecurringExpense,
): RecurringExpenseDto {
  return {
    id: expense.id,
    userId: expense.userId,
    name: expense.name,
    category: expense.category,
    monthlyAmount: expense.monthlyAmount,
    createdAt: expense.createdAt.toISOString(),
  };
}

export function toTransaction(transaction: Transaction): TransactionDto {
  return {
    id: transaction.id,
    userId: transaction.userId,
    type: transaction.type,
    name: transaction.name,
    category: transaction.category,
    amount: transaction.amount,
    hoursValue: transaction.hoursValue,
    date: transaction.date,
    isForceMajeure: transaction.isForceMajeure,
    createdAt: transaction.createdAt.toISOString(),
  };
}

export function toWishlistItem(item: WishlistItem): WishlistItemDto {
  return {
    id: item.id,
    userId: item.userId,
    title: item.title,
    price: item.price,
    hoursRequired: item.hoursRequired,
    coolingOffHours: item.coolingOffHours,
    status: item.status,
    createdAt: item.createdAt.toISOString(),
    coolingOffExpiresAt: item.coolingOffExpiresAt.toISOString(),
  };
}
