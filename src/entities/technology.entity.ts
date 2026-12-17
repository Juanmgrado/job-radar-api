import { Column, Entity, ManyToMany, type Relation } from 'typeorm';
import { AppBaseEntity } from './base.entity';
import { JobOffer } from './job-offer.entity';

@Entity('technologies')
export class Technology extends AppBaseEntity {
  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  // Variantes con las que se detecta en el texto (ej. "node", "nodejs").
  @Column({ type: 'text', array: true, default: () => "'{}'" })
  aliases: string[];

  @Column({ type: 'varchar', length: 50, nullable: true })
  category: string | null;

  @ManyToMany(() => JobOffer, (offer) => offer.technologies)
  offers: Relation<JobOffer[]>;
}
