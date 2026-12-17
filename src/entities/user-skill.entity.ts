import { Column, Entity, ManyToOne, type Relation, Unique } from 'typeorm';
import { AppBaseEntity } from './base.entity';
import { User } from './user.entity';
import { Technology } from './technology.entity';
import { SkillLevel } from '../common/enums';

@Entity('user_skills')
@Unique(['user', 'technology'])
export class UserSkill extends AppBaseEntity {
  @ManyToOne(() => User, (user) => user.skills, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  user: Relation<User>;

  @ManyToOne(() => Technology, { nullable: false, onDelete: 'CASCADE' })
  technology: Relation<Technology>;

  @Column({ type: 'enum', enum: SkillLevel, default: SkillLevel.BEGINNER })
  level: SkillLevel;
}
