import { Column, Entity, ManyToOne, type Relation, Unique } from 'typeorm';
import { AppBaseEntity } from './base.entity';
import { Alert } from './alert.entity';
import { JobOffer } from './job-offer.entity';

@Entity('alert_deliveries')
@Unique(['alert', 'offer'])
export class AlertDelivery extends AppBaseEntity {
  @ManyToOne(() => Alert, (alert) => alert.deliveries, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  alert: Relation<Alert>;

  @ManyToOne(() => JobOffer, { nullable: false, onDelete: 'CASCADE' })
  offer: Relation<JobOffer>;

  @Column({ type: 'timestamptz', default: () => 'now()' })
  sentAt: Date;
}
