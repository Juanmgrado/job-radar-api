import {
  Column,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  type Relation,
  Unique,
} from 'typeorm';
import { AppBaseEntity } from './base.entity';
import { Source } from './source.entity';
import { Company } from './company.entity';
import { Technology } from './technology.entity';
import { WorkMode } from '../common/enums';

@Entity('job_offers')
@Unique(['source', 'externalId'])
export class JobOffer extends AppBaseEntity {
  @ManyToOne(() => Source, (source) => source.offers, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  source: Relation<Source>;

  @Column({ type: 'varchar', length: 255 })
  externalId: string;

  @Index()
  @ManyToOne(() => Company, (company) => company.offers, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  company: Relation<Company>;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 2048 })
  url: string;

  @Column({ type: 'varchar', nullable: true })
  location: string | null;

  @Column({ type: 'varchar', length: 2, nullable: true })
  country: string | null;

  @Column({ type: 'enum', enum: WorkMode, default: WorkMode.UNKNOWN })
  workMode: WorkMode;

  @Column({ type: 'varchar', length: 50, nullable: true })
  employmentType: string | null;

  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true })
  salaryMin: string | null;

  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true })
  salaryMax: string | null;

  @Column({ type: 'varchar', length: 3, nullable: true })
  salaryCurrency: string | null;

  @Index()
  @Column({ type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'jsonb', nullable: true })
  rawData: Record<string, unknown> | null;

  @ManyToMany(() => Technology, (technology) => technology.offers)
  @JoinTable({ name: 'job_offer_technologies' })
  technologies: Relation<Technology[]>;

  @Index()
  @ManyToOne(() => JobOffer, (offer) => offer.duplicates, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  canonicalOffer: Relation<JobOffer> | null;

  @OneToMany(() => JobOffer, (offer) => offer.canonicalOffer)
  duplicates: Relation<JobOffer[]>;
}
