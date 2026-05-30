import { MigrationInterface, QueryRunner } from "typeorm";

export class OnboardingResults1780159673735 implements MigrationInterface {
    name = 'OnboardingResults1780159673735'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "onboarding_results" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "monthlyIncome" numeric(10,2) NOT NULL DEFAULT 0.00, "savingsGoal" numeric(10,2) NOT NULL DEFAULT 0.00, "hourlyRate" numeric(10,2) NOT NULL DEFAULT 0.00, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "REL_8d34ac70a5e9d97f85ac34061d" UNIQUE ("userId"), CONSTRAINT "PK_864fa298120a243bfa5feaa7048" PRIMARY KEY ("id"))`);
        await queryRunner.query(`INSERT INTO "onboarding_results" ("userId", "monthlyIncome", "savingsGoal", "hourlyRate") SELECT "id", "monthlyIncome", "savingsGoal", "hourlyRate" FROM "users"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "monthlyIncome"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "savingsGoal"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "hourlyRate"`);
        await queryRunner.query(`ALTER TABLE "onboarding_results" ADD CONSTRAINT "FK_8d34ac70a5e9d97f85ac34061d8" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "onboarding_results" DROP CONSTRAINT "FK_8d34ac70a5e9d97f85ac34061d8"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "hourlyRate" numeric(10,2) NOT NULL DEFAULT 0.00`);
        await queryRunner.query(`ALTER TABLE "users" ADD "savingsGoal" numeric(10,2) NOT NULL DEFAULT 0.00`);
        await queryRunner.query(`ALTER TABLE "users" ADD "monthlyIncome" numeric(10,2) NOT NULL DEFAULT 0.00`);
        await queryRunner.query(`UPDATE "users" u SET "monthlyIncome" = o."monthlyIncome", "savingsGoal" = o."savingsGoal", "hourlyRate" = o."hourlyRate" FROM "onboarding_results" o WHERE u."id" = o."userId"`);
        await queryRunner.query(`DROP TABLE "onboarding_results"`);
    }

}
