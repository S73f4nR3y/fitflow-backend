import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { UserSubscription } from './user-subscription.entity';

@Entity('membership_plans')
export class MembershipPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'int' })
  durationDays: number;

  @Column({ type: 'simple-json', nullable: true })
  features: string[];

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  stripePriceId: string;

  @Column({ default: 0 })
  maxClassesPerMonth: number;

  @Column({ default: false })
  unlimitedClasses: boolean;

  @Column({ nullable: true })
  imageUrl: string;

  @OneToMany(() => UserSubscription, (subscription) => subscription.plan)
  subscriptions: UserSubscription[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}