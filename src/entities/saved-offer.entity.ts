import { Column, Entity, ManyToOne, type Relation, Unique } from 'typeorm';
import { AppBaseEntity } from './base.entity';
import { User } from './user.entity';
import { JobOffer } from './job-offer.entity';

@Entity('saved_offers')
@Unique(['user', 'offer'])
export class SavedOffer extends AppBaseEntity {
  @ManyToOne(() => User, (user) => user.savedOffers, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  user: Relation<User>;

  @ManyToOne(() => JobOffer, { nullable: false, onDelete: 'CASCADE' })
  offer: Relation<JobOffer>;

  @Column({ type: 'text', nullable: true })
  notes: string | null;
}
