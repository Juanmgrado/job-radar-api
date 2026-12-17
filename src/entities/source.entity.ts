import { Column, Entity, OneToMany, type Relation } from 'typeorm';
import { AppBaseEntity } from './base.entity';
import { JobOffer } from './job-offer.entity';
import { ImportRun } from './import-run.entity';

@Entity('sources')
export class Source extends AppBaseEntity {
  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @Column({ type: 'varchar', nullable: true })
  baseUrl: string | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => JobOffer, (offer) => offer.source)
  offers: Relation<JobOffer[]>;

  @OneToMany(() => ImportRun, (run) => run.source)
  importRuns: Relation<ImportRun[]>;
}
