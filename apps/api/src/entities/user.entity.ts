import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RecurringExpense } from './recurring-expense.entity';
import { Transaction } from './transaction.entity';
import { WishlistItem } from './wishlist-item.entity';
import { Notification } from './notification.entity';
import { OnboardingResult } from './onboarding-result.entity';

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

  @OneToOne(() => OnboardingResult, (onboarding) => onboarding.user, {
    cascade: true,
    eager: true,
    nullable: true,
  })
  onboardingResult?: OnboardingResult | null;

  get monthlyIncome(): string {
    return this.onboardingResult?.monthlyIncome ?? '0.00';
  }

  get savingsGoal(): string {
    return this.onboardingResult?.savingsGoal ?? '0.00';
  }

  get hourlyRate(): string {
    return this.onboardingResult?.hourlyRate ?? '0.00';
  }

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
