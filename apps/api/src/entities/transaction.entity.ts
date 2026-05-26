import { TransactionCategory, TransactionType } from '@finmind/shared-types';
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

@Entity('transactions')
@Index(['userId'])
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({
    type: 'enum',
    enum: TransactionType,
    enumName: 'transaction_type_enum',
  })
  type: TransactionType;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: TransactionCategory,
    enumName: 'transaction_category_enum',
  })
  category: TransactionCategory;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  hoursValue: string | null;

  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  date: string;

  @Column({ default: false })
  isForceMajeure: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.transactions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}
