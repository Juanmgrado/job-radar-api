import {
  Column,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  type Relation,
} from 'typeorm';
import { AppBaseEntity } from './base.entity';
import { User } from './user.entity';
import { Technology } from './technology.entity';
import { AlertDelivery } from './alert-delivery.entity';
import { AlertFrequency, WorkMode } from '../common/enums';

@Entity('alerts')
export class Alert extends AppBaseEntity {
  @Index()
  @ManyToOne(() => User, (user) => user.alerts, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  user: Relation<User>;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  keywords: string[];

  @Column({ type: 'varchar', nullable: true })
  location: string | null;

  @Column({ type: 'enum', enum: WorkMode, nullable: true })
  workMode: WorkMode | null;

  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true })
  minSalary: string | null;

  @Column({
    type: 'enum',
    enum: AlertFrequency,
    default: AlertFrequency.DAILY,
  })
  frequency: AlertFrequency;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  lastRunAt: Date | null;

  @ManyToMany(() => Technology)
  @JoinTable({ name: 'alert_technologies' })
  technologies: Relation<Technology[]>;

  @OneToMany(() => AlertDelivery, (delivery) => delivery.alert)
  deliveries: Relation<AlertDelivery[]>;
}
