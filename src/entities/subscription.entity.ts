import { Column, Entity, Index, ManyToOne, type Relation } from 'typeorm';
import { AppBaseEntity } from './base.entity';
import { User } from './user.entity';

@Entity('subscriptions')
export class Subscription extends AppBaseEntity {
  @Index()
  @ManyToOne(() => User, (user) => user.subscriptions, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  user: Relation<User>;

  @Column({ type: 'varchar', length: 255 })
  stripeCustomerId: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  stripeSubscriptionId: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  stripePriceId: string | null;

  // active, trialing, past_due, canceled, incomplete...
  @Column({ type: 'varchar', length: 50 })
  status: string;

  @Column({ type: 'timestamptz', nullable: true })
  currentPeriodEnd: Date | null;

  @Column({ type: 'boolean', default: false })
  cancelAtPeriodEnd: boolean;
}
