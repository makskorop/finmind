import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RecurringExpense } from './recurring-expense.entity';
import { Transaction } from './transaction.entity';
import { WishlistItem } from './wishlist-item.entity';
import { Notification } from './notification.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column({ type: 'varchar', nullable: true })
  refreshTokenHash: string | null;

  @Column()
  fullName: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: () => '0.00' })
  monthlyIncome: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: () => '0.00' })
  savingsGoal: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: () => '0.00' })
  hourlyRate: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => RecurringExpense, (expense) => expense.user)
  recurringExpenses: RecurringExpense[];

  @OneToMany(() => Transaction, (transaction) => transaction.user)
  transactions: Transaction[];

  @OneToMany(() => WishlistItem, (item) => item.user)
  wishlistItems: WishlistItem[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];
}
