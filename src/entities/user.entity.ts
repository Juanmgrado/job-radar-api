import { Column, Entity, OneToMany, type Relation } from 'typeorm';
import { AppBaseEntity } from './base.entity';
import { UserRole } from '../common/enums';
import { RefreshToken } from './refresh-token.entity';
import { SavedOffer } from './saved-offer.entity';
import { Alert } from './alert.entity';
import { Subscription } from './subscription.entity';
import { UserSkill } from './user-skill.entity';

@Entity('users')
export class User extends AppBaseEntity {
  @Column({ type: 'varchar', length: 25, nullable: false })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, select: false })
  passwordHash: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Column({ type: 'varchar', length: 10, default: 'es' })
  locale: string;

  @OneToMany(() => RefreshToken, (token) => token.user)
  refreshTokens: Relation<RefreshToken[]>;

  @OneToMany(() => SavedOffer, (saved) => saved.user)
  savedOffers: Relation<SavedOffer[]>;

  @OneToMany(() => Alert, (alert) => alert.user)
  alerts: Relation<Alert[]>;

  @OneToMany(() => Subscription, (subscription) => subscription.user)
  subscriptions: Relation<Subscription[]>;

  @OneToMany(() => UserSkill, (skill) => skill.user)
  skills: Relation<UserSkill[]>;
}
