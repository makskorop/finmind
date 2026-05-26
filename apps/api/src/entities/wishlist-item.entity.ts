import { WishlistStatus } from '@finmind/shared-types';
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

@Entity('wishlist_items')
@Index(['userId'])
export class WishlistItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column()
  title: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  hoursRequired: string;

  @Column({ type: 'int' })
  coolingOffHours: number;

  @Column({
    type: 'enum',
    enum: WishlistStatus,
    enumName: 'wishlist_status_enum',
  })
  status: WishlistStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column({ type: 'timestamptz' })
  coolingOffExpiresAt: Date;

  @ManyToOne(() => User, (user) => user.wishlistItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}
