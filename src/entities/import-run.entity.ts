import { Column, Entity, Index, ManyToOne, type Relation } from 'typeorm';
import { AppBaseEntity } from './base.entity';
import { Source } from './source.entity';
import { ImportStatus } from '../common/enums';

@Entity('import_runs')
export class ImportRun extends AppBaseEntity {
  @Index()
  @ManyToOne(() => Source, (source) => source.importRuns, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  source: Relation<Source>;

  @Column({ type: 'enum', enum: ImportStatus, default: ImportStatus.RUNNING })
  status: ImportStatus;

  @Column({ type: 'timestamptz', default: () => 'now()' })
  startedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  finishedAt: Date | null;

  @Column({ type: 'int', default: 0 })
  fetchedCount: number;

  @Column({ type: 'int', default: 0 })
  createdCount: number;

  @Column({ type: 'int', default: 0 })
  updatedCount: number;

  @Column({ type: 'int', default: 0 })
  duplicateCount: number;

  @Column({ type: 'text', nullable: true })
  errorMessage: string | null;
}
