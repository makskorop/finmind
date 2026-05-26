import { RecurringExpenseCategory } from '@finmind/shared-types';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('recurring_expenses')
@Index(['userId'])
export class RecurringExpense {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: RecurringExpenseCategory,
    enumName: 'recurring_expense_category_enum',
  })
  category: RecurringExpenseCategory;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monthlyAmount: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.recurringExpenses, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User;
}
