import { RecurringExpenseCategory } from '@finmind/shared-types';
import { CreateRecurringExpenseDto } from '../modules/recurring-expenses/dto/create-recurring-expense.dto';
import { CreateTransactionDto } from '../modules/transactions/dto/create-transaction.dto';
import { CreateWishlistItemDto } from '../modules/wishlist/dto/create-wishlist-item.dto';

describe('DTO contract alignment', () => {
  it('CreateRecurringExpenseDto keys match payload shape', () => {
    const dto = new CreateRecurringExpenseDto();
    dto.name = 'Rent';
    dto.category = RecurringExpenseCategory.HOUSING;
    dto.monthlyAmount = 1000;

    const payload: {
      name: string;
      category: RecurringExpenseCategory;
      monthlyAmount: number;
    } = {
      name: dto.name,
      category: dto.category,
      monthlyAmount: dto.monthlyAmount,
    };

    expect(payload.monthlyAmount).toBe(1000);
  });

  it('CreateTransactionDto excludes server-computed hoursValue', () => {
    const dto = new CreateTransactionDto();
    expect('hoursValue' in dto).toBe(false);
  });

  it('CreateWishlistItemDto excludes server-computed fields', () => {
    const dto = new CreateWishlistItemDto();
    expect('hoursRequired' in dto).toBe(false);
    expect('coolingOffExpiresAt' in dto).toBe(false);
    expect('status' in dto).toBe(false);
  });
});
