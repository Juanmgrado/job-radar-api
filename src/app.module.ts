import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './config/database.config';
import { HealthModule } from './health/health.module';
import { validateEnv } from './config/env.validations';
import { EntitiesModule } from './entities/entities.module';

@Module(
  {
    imports: [
      ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
      TypeOrmModule.forRootAsync({
        inject: [ConfigService],
        useFactory: databaseConfig,
      }),
      EntitiesModule,
      HealthModule,
    ],
    controllers: [AppController],
    providers: [AppService],
  },
)
export class AppModule {}
