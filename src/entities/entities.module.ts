import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Source } from './source.entity';
import { ImportRun } from './import-run.entity';
import { Company } from './company.entity';
import { JobOffer } from './job-offer.entity';
import { Technology } from './technology.entity';
import { User } from './user.entity';
import { RefreshToken } from './refresh-token.entity';
import { SavedOffer } from './saved-offer.entity';
import { Alert } from './alert.entity';
import { AlertDelivery } from './alert-delivery.entity';
import { Subscription } from './subscription.entity';
import { StripeEvent } from './stripe-event.entity';
import { UserSkill } from './user-skill.entity';

const entities = [
  Source,
  ImportRun,
  Company,
  JobOffer,
  Technology,
  User,
  RefreshToken,
  SavedOffer,
  Alert,
  AlertDelivery,
  Subscription,
  StripeEvent,
  UserSkill,
];

@Module({
  imports: [TypeOrmModule.forFeature(entities)],
  exports: [TypeOrmModule],
})
export class EntitiesModule {}
