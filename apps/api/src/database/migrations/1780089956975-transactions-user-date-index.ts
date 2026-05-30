import { MigrationInterface, QueryRunner } from "typeorm";

export class TransactionsUserDateIndex1780089956975 implements MigrationInterface {
    name = 'TransactionsUserDateIndex1780089956975'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "monthlyIncome" SET DEFAULT '0.00'`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "savingsGoal" SET DEFAULT '0.00'`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "hourlyRate" SET DEFAULT '0.00'`);
        await queryRunner.query(`CREATE INDEX "IDX_31c0fafe7c59f688d0e7e7e322" ON "transactions"  ("userId", "date") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_31c0fafe7c59f688d0e7e7e322"`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "hourlyRate" SET DEFAULT 0.00`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "savingsGoal" SET DEFAULT 0.00`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "monthlyIncome" SET DEFAULT 0.00`);
    }

}
