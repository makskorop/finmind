import { MigrationInterface, QueryRunner } from 'typeorm';

export class TransactionCategoryVarchar1779967416459 implements MigrationInterface {
  name = 'TransactionCategoryVarchar1779967416459';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "transactions" DROP COLUMN "category"`,
    );
    await queryRunner.query(`DROP TYPE "public"."transaction_category_enum"`);
    await queryRunner.query(
      `ALTER TABLE "transactions" ADD "category" character varying(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "monthlyIncome" SET DEFAULT '0.00'`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "savingsGoal" SET DEFAULT '0.00'`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "hourlyRate" SET DEFAULT '0.00'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "hourlyRate" SET DEFAULT 0.00`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "savingsGoal" SET DEFAULT 0.00`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "monthlyIncome" SET DEFAULT 0.00`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" DROP COLUMN "category"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."transaction_category_enum" AS ENUM('FOOD', 'CAFE', 'TRANSPORT', 'ENTERTAINMENT', 'HEALTH', 'FORCE_MAJEURE', 'OTHER')`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" ADD "category" "public"."transaction_category_enum" NOT NULL`,
    );
  }
}
