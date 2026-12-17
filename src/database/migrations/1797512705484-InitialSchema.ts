import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1797512705484 implements MigrationInterface {
    name = 'InitialSchema1797512705484'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "refresh_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "tokenHash" character varying(255) NOT NULL, "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, "revokedAt" TIMESTAMP WITH TIME ZONE, "userId" uuid NOT NULL, CONSTRAINT "UQ_c25bc63d248ca90e8dcc1d92d06" UNIQUE ("tokenHash"), CONSTRAINT "PK_7d8bee0204106019488c4c50ffa" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_610102b60fea1455310ccd299d" ON "refresh_tokens"  ("userId") `);
        await queryRunner.query(`CREATE TYPE "public"."import_runs_status_enum" AS ENUM('running', 'success', 'failed')`);
        await queryRunner.query(`CREATE TABLE "import_runs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "status" "public"."import_runs_status_enum" NOT NULL DEFAULT 'running', "startedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "finishedAt" TIMESTAMP WITH TIME ZONE, "fetchedCount" integer NOT NULL DEFAULT '0', "createdCount" integer NOT NULL DEFAULT '0', "updatedCount" integer NOT NULL DEFAULT '0', "duplicateCount" integer NOT NULL DEFAULT '0', "errorMessage" text, "sourceId" uuid NOT NULL, CONSTRAINT "PK_2f4f95d6fde4a7602f6b79f10e8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_7b7182cfef2325627f657b0eda" ON "import_runs"  ("sourceId") `);
        await queryRunner.query(`CREATE TABLE "sources" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying(100) NOT NULL, "slug" character varying(100) NOT NULL, "baseUrl" character varying, "isActive" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_ee4027d72bd2c0c01c4d1fc1109" UNIQUE ("name"), CONSTRAINT "UQ_9a5cea873a16f3b91692a889d17" UNIQUE ("slug"), CONSTRAINT "PK_85523beafe5a2a6b90b02096443" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "companies" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying(255) NOT NULL, "normalizedName" character varying(255) NOT NULL, "website" character varying, "logoUrl" character varying, CONSTRAINT "UQ_3af93254f2193386647d2f749ff" UNIQUE ("normalizedName"), CONSTRAINT "PK_d4bc3e82a314fa9e29f652c2c22" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "technologies" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying(100) NOT NULL, "slug" character varying(100) NOT NULL, "aliases" text array NOT NULL DEFAULT '{}', "category" character varying(50), CONSTRAINT "UQ_46800813f460eb131823371caee" UNIQUE ("name"), CONSTRAINT "UQ_e1b296cd0df9807f28db43bcab6" UNIQUE ("slug"), CONSTRAINT "PK_9a97465b79568f00becacdd4e4a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."job_offers_workmode_enum" AS ENUM('remote', 'hybrid', 'onsite', 'unknown')`);
        await queryRunner.query(`CREATE TABLE "job_offers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "externalId" character varying(255) NOT NULL, "title" character varying(500) NOT NULL, "description" text, "url" character varying(2048) NOT NULL, "location" character varying, "country" character varying(2), "workMode" "public"."job_offers_workmode_enum" NOT NULL DEFAULT 'unknown', "employmentType" character varying(50), "salaryMin" numeric(12,2), "salaryMax" numeric(12,2), "salaryCurrency" character varying(3), "publishedAt" TIMESTAMP WITH TIME ZONE, "isActive" boolean NOT NULL DEFAULT true, "rawData" jsonb, "sourceId" uuid NOT NULL, "companyId" uuid NOT NULL, "canonicalOfferId" uuid, CONSTRAINT "UQ_7a4b3acafaff476a6546657cb40" UNIQUE ("sourceId", "externalId"), CONSTRAINT "PK_9a54d36bd6829979f945defdeb5" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_b83b3a5272682cf82586222909" ON "job_offers"  ("companyId") `);
        await queryRunner.query(`CREATE INDEX "IDX_102f3e7f08395f27d6b334e4df" ON "job_offers"  ("publishedAt") `);
        await queryRunner.query(`CREATE INDEX "IDX_9e1a216c0d027ec2be8ee85ed7" ON "job_offers"  ("canonicalOfferId") `);
        await queryRunner.query(`CREATE TABLE "saved_offers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "notes" text, "userId" uuid NOT NULL, "offerId" uuid NOT NULL, CONSTRAINT "UQ_51b3e6a619763964e2c1484843e" UNIQUE ("userId", "offerId"), CONSTRAINT "PK_0054025d96dc5f043842451ab4a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "subscriptions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "stripeCustomerId" character varying(255) NOT NULL, "stripeSubscriptionId" character varying(255) NOT NULL, "stripePriceId" character varying(255), "status" character varying(50) NOT NULL, "currentPeriodEnd" TIMESTAMP WITH TIME ZONE, "cancelAtPeriodEnd" boolean NOT NULL DEFAULT false, "userId" uuid NOT NULL, CONSTRAINT "UQ_2b708d303a3196a61cc88d08931" UNIQUE ("stripeSubscriptionId"), CONSTRAINT "PK_a87248d73155605cf782be9ee5e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_fbdba4e2ac694cf8c9cecf4dc8" ON "subscriptions"  ("userId") `);
        await queryRunner.query(`CREATE TYPE "public"."user_skills_level_enum" AS ENUM('beginner', 'intermediate', 'advanced', 'expert')`);
        await queryRunner.query(`CREATE TABLE "user_skills" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "level" "public"."user_skills_level_enum" NOT NULL DEFAULT 'beginner', "userId" uuid NOT NULL, "technologyId" uuid NOT NULL, CONSTRAINT "UQ_a35116cf10cc43ec434ab2e9d58" UNIQUE ("userId", "technologyId"), CONSTRAINT "PK_4d0a72117fbf387752dbc8506af" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('user', 'admin')`);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying(25) NOT NULL, "email" character varying(255) NOT NULL, "passwordHash" character varying(255) NOT NULL, "role" "public"."users_role_enum" NOT NULL DEFAULT 'user', "locale" character varying(10) NOT NULL DEFAULT 'es', CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "alert_deliveries" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "sentAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "alertId" uuid NOT NULL, "offerId" uuid NOT NULL, CONSTRAINT "UQ_761385591a185eb563db17dbaa7" UNIQUE ("alertId", "offerId"), CONSTRAINT "PK_b3d51c95891264fb62df41582ad" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."alerts_workmode_enum" AS ENUM('remote', 'hybrid', 'onsite', 'unknown')`);
        await queryRunner.query(`CREATE TYPE "public"."alerts_frequency_enum" AS ENUM('instant', 'daily', 'weekly')`);
        await queryRunner.query(`CREATE TABLE "alerts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying(100) NOT NULL, "keywords" text array NOT NULL DEFAULT '{}', "location" character varying, "workMode" "public"."alerts_workmode_enum", "minSalary" numeric(12,2), "frequency" "public"."alerts_frequency_enum" NOT NULL DEFAULT 'daily', "isActive" boolean NOT NULL DEFAULT true, "lastRunAt" TIMESTAMP WITH TIME ZONE, "userId" uuid NOT NULL, CONSTRAINT "PK_60f895662df096bfcdfab7f4b96" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_f2678f7b11e5128abbbc451190" ON "alerts"  ("userId") `);
        await queryRunner.query(`CREATE TABLE "stripe_events" ("id" character varying(255) NOT NULL, "type" character varying(100) NOT NULL, "processedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_d3247bd5fc3f66b6982bbcdd897" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "job_offer_technologies" ("jobOffersId" uuid NOT NULL, "technologiesId" uuid NOT NULL, CONSTRAINT "PK_e2a0422219a5abb483a9dbc99e1" PRIMARY KEY ("jobOffersId", "technologiesId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_d7c958ab7b167ce33d6b933cb5" ON "job_offer_technologies"  ("jobOffersId") `);
        await queryRunner.query(`CREATE INDEX "IDX_107446b7fd7450fe60542bcea2" ON "job_offer_technologies"  ("technologiesId") `);
        await queryRunner.query(`CREATE TABLE "alert_technologies" ("alertsId" uuid NOT NULL, "technologiesId" uuid NOT NULL, CONSTRAINT "PK_c3d758256d311905c5d0bc452b7" PRIMARY KEY ("alertsId", "technologiesId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_bb0345cc343450ba23baa9db9a" ON "alert_technologies"  ("alertsId") `);
        await queryRunner.query(`CREATE INDEX "IDX_5a1b4c4c5930e10eb8571fa766" ON "alert_technologies"  ("technologiesId") `);
        await queryRunner.query(`ALTER TABLE "refresh_tokens" ADD CONSTRAINT "FK_610102b60fea1455310ccd299de" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "import_runs" ADD CONSTRAINT "FK_7b7182cfef2325627f657b0edac" FOREIGN KEY ("sourceId") REFERENCES "sources"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "job_offers" ADD CONSTRAINT "FK_6a190e11694c626d4579f83e213" FOREIGN KEY ("sourceId") REFERENCES "sources"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "job_offers" ADD CONSTRAINT "FK_b83b3a5272682cf82586222909f" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "job_offers" ADD CONSTRAINT "FK_9e1a216c0d027ec2be8ee85ed7a" FOREIGN KEY ("canonicalOfferId") REFERENCES "job_offers"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "saved_offers" ADD CONSTRAINT "FK_76386c6353255ee79312c110e22" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "saved_offers" ADD CONSTRAINT "FK_387cdc1cb217ab44747a8bdaa3b" FOREIGN KEY ("offerId") REFERENCES "job_offers"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_fbdba4e2ac694cf8c9cecf4dc84" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_skills" ADD CONSTRAINT "FK_60177dd93dcdc055e4eaa93bade" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_skills" ADD CONSTRAINT "FK_be18fc0b90df4ad853594ad175f" FOREIGN KEY ("technologyId") REFERENCES "technologies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "alert_deliveries" ADD CONSTRAINT "FK_0e1a6518faaf84087ad7ce73579" FOREIGN KEY ("alertId") REFERENCES "alerts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "alert_deliveries" ADD CONSTRAINT "FK_c860ae608f2af8e56e2a6406e4b" FOREIGN KEY ("offerId") REFERENCES "job_offers"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "alerts" ADD CONSTRAINT "FK_f2678f7b11e5128abbbc4511906" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "job_offer_technologies" ADD CONSTRAINT "FK_d7c958ab7b167ce33d6b933cb5d" FOREIGN KEY ("jobOffersId") REFERENCES "job_offers"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "job_offer_technologies" ADD CONSTRAINT "FK_107446b7fd7450fe60542bcea2e" FOREIGN KEY ("technologiesId") REFERENCES "technologies"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "alert_technologies" ADD CONSTRAINT "FK_bb0345cc343450ba23baa9db9a4" FOREIGN KEY ("alertsId") REFERENCES "alerts"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "alert_technologies" ADD CONSTRAINT "FK_5a1b4c4c5930e10eb8571fa766b" FOREIGN KEY ("technologiesId") REFERENCES "technologies"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "alert_technologies" DROP CONSTRAINT "FK_5a1b4c4c5930e10eb8571fa766b"`);
        await queryRunner.query(`ALTER TABLE "alert_technologies" DROP CONSTRAINT "FK_bb0345cc343450ba23baa9db9a4"`);
        await queryRunner.query(`ALTER TABLE "job_offer_technologies" DROP CONSTRAINT "FK_107446b7fd7450fe60542bcea2e"`);
        await queryRunner.query(`ALTER TABLE "job_offer_technologies" DROP CONSTRAINT "FK_d7c958ab7b167ce33d6b933cb5d"`);
        await queryRunner.query(`ALTER TABLE "alerts" DROP CONSTRAINT "FK_f2678f7b11e5128abbbc4511906"`);
        await queryRunner.query(`ALTER TABLE "alert_deliveries" DROP CONSTRAINT "FK_c860ae608f2af8e56e2a6406e4b"`);
        await queryRunner.query(`ALTER TABLE "alert_deliveries" DROP CONSTRAINT "FK_0e1a6518faaf84087ad7ce73579"`);
        await queryRunner.query(`ALTER TABLE "user_skills" DROP CONSTRAINT "FK_be18fc0b90df4ad853594ad175f"`);
        await queryRunner.query(`ALTER TABLE "user_skills" DROP CONSTRAINT "FK_60177dd93dcdc055e4eaa93bade"`);
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_fbdba4e2ac694cf8c9cecf4dc84"`);
        await queryRunner.query(`ALTER TABLE "saved_offers" DROP CONSTRAINT "FK_387cdc1cb217ab44747a8bdaa3b"`);
        await queryRunner.query(`ALTER TABLE "saved_offers" DROP CONSTRAINT "FK_76386c6353255ee79312c110e22"`);
        await queryRunner.query(`ALTER TABLE "job_offers" DROP CONSTRAINT "FK_9e1a216c0d027ec2be8ee85ed7a"`);
        await queryRunner.query(`ALTER TABLE "job_offers" DROP CONSTRAINT "FK_b83b3a5272682cf82586222909f"`);
        await queryRunner.query(`ALTER TABLE "job_offers" DROP CONSTRAINT "FK_6a190e11694c626d4579f83e213"`);
        await queryRunner.query(`ALTER TABLE "import_runs" DROP CONSTRAINT "FK_7b7182cfef2325627f657b0edac"`);
        await queryRunner.query(`ALTER TABLE "refresh_tokens" DROP CONSTRAINT "FK_610102b60fea1455310ccd299de"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_5a1b4c4c5930e10eb8571fa766"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_bb0345cc343450ba23baa9db9a"`);
        await queryRunner.query(`DROP TABLE "alert_technologies"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_107446b7fd7450fe60542bcea2"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d7c958ab7b167ce33d6b933cb5"`);
        await queryRunner.query(`DROP TABLE "job_offer_technologies"`);
        await queryRunner.query(`DROP TABLE "stripe_events"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f2678f7b11e5128abbbc451190"`);
        await queryRunner.query(`DROP TABLE "alerts"`);
        await queryRunner.query(`DROP TYPE "public"."alerts_frequency_enum"`);
        await queryRunner.query(`DROP TYPE "public"."alerts_workmode_enum"`);
        await queryRunner.query(`DROP TABLE "alert_deliveries"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
        await queryRunner.query(`DROP TABLE "user_skills"`);
        await queryRunner.query(`DROP TYPE "public"."user_skills_level_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_fbdba4e2ac694cf8c9cecf4dc8"`);
        await queryRunner.query(`DROP TABLE "subscriptions"`);
        await queryRunner.query(`DROP TABLE "saved_offers"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_9e1a216c0d027ec2be8ee85ed7"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_102f3e7f08395f27d6b334e4df"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b83b3a5272682cf82586222909"`);
        await queryRunner.query(`DROP TABLE "job_offers"`);
        await queryRunner.query(`DROP TYPE "public"."job_offers_workmode_enum"`);
        await queryRunner.query(`DROP TABLE "technologies"`);
        await queryRunner.query(`DROP TABLE "companies"`);
        await queryRunner.query(`DROP TABLE "sources"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_7b7182cfef2325627f657b0eda"`);
        await queryRunner.query(`DROP TABLE "import_runs"`);
        await queryRunner.query(`DROP TYPE "public"."import_runs_status_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_610102b60fea1455310ccd299d"`);
        await queryRunner.query(`DROP TABLE "refresh_tokens"`);
    }

}
