import { Column, Entity, OneToMany, type Relation } from 'typeorm';
import { AppBaseEntity } from './base.entity';
import { JobOffer } from './job-offer.entity';

@Entity('companies')
export class Company extends AppBaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  normalizedName: string;

  @Column({ type: 'varchar', nullable: true })
  website: string | null;

  @Column({ type: 'varchar', nullable: true })
  logoUrl: string | null;

  @OneToMany(() => JobOffer, (offer) => offer.company)
  offers: Relation<JobOffer[]>;
}
