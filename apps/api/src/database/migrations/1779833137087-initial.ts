import { MigrationInterface, QueryRunner } from 'typeorm';

export class Initial1779833137087 implements MigrationInterface {
  name = 'Initial1779833137087';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."transaction_type_enum" AS ENUM('INCOME', 'EXPENSE')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."transaction_category_enum" AS ENUM('FOOD', 'CAFE', 'TRANSPORT', 'ENTERTAINMENT', 'HEALTH', 'FORCE_MAJEURE', 'OTHER')`,
    );
    await queryRunner.query(
      `CREATE TABLE "transactions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "type" "public"."transaction_type_enum" NOT NULL, "name" character varying NOT NULL, "category" "public"."transaction_category_enum" NOT NULL, "amount" numeric(10,2) NOT NULL, "hoursValue" numeric(10,2), "date" date NOT NULL DEFAULT ('now'::text)::date, "isForceMajeure" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_a219afd8dd77ed80f5a862f1db9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6bb58f2b6e30cb51a6504599f4" ON "transactions"  ("userId") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."wishlist_status_enum" AS ENUM('ACTIVE_COOLING', 'ACTIVE_AVAILABLE', 'COMPLETED', 'ARCHIVED', 'CANCELED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "wishlist_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "title" character varying NOT NULL, "price" numeric(10,2) NOT NULL, "hoursRequired" numeric(10,2) NOT NULL, "coolingOffHours" integer NOT NULL, "status" "public"."wishlist_status_enum" NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "coolingOffExpiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_0bd52924a97cda208ed2a07bd69" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3167e7490f12ed329a36703d98" ON "wishlist_items"  ("userId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL, "passwordHash" character varying NOT NULL, "refreshTokenHash" character varying, "fullName" character varying NOT NULL, "monthlyIncome" numeric(10,2) NOT NULL DEFAULT '0.00', "savingsGoal" numeric(10,2) NOT NULL DEFAULT '0.00', "hourlyRate" numeric(10,2) NOT NULL DEFAULT '0.00', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."recurring_expense_category_enum" AS ENUM('HOUSING', 'UTILITIES', 'LOANS', 'SUBSCRIPTIONS', 'OTHER')`,
    );
    await queryRunner.query(
      `CREATE TABLE "recurring_expenses" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "name" character varying NOT NULL, "category" "public"."recurring_expense_category_enum" NOT NULL, "monthlyAmount" numeric(10,2) NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_592b47923f3bdb6035439182e66" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c3a0703f52dda84b1df25ce195" ON "recurring_expenses"  ("userId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" ADD CONSTRAINT "FK_6bb58f2b6e30cb51a6504599f41" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "wishlist_items" ADD CONSTRAINT "FK_3167e7490f12ed329a36703d980" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "recurring_expenses" ADD CONSTRAINT "FK_c3a0703f52dda84b1df25ce1959" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "recurring_expenses" DROP CONSTRAINT "FK_c3a0703f52dda84b1df25ce1959"`,
    );
    await queryRunner.query(
      `ALTER TABLE "wishlist_items" DROP CONSTRAINT "FK_3167e7490f12ed329a36703d980"`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" DROP CONSTRAINT "FK_6bb58f2b6e30cb51a6504599f41"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_c3a0703f52dda84b1df25ce195"`,
    );
    await queryRunner.query(`DROP TABLE "recurring_expenses"`);
    await queryRunner.query(
      `DROP TYPE "public"."recurring_expense_category_enum"`,
    );
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_3167e7490f12ed329a36703d98"`,
    );
    await queryRunner.query(`DROP TABLE "wishlist_items"`);
    await queryRunner.query(`DROP TYPE "public"."wishlist_status_enum"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_6bb58f2b6e30cb51a6504599f4"`,
    );
    await queryRunner.query(`DROP TABLE "transactions"`);
    await queryRunner.query(`DROP TYPE "public"."transaction_category_enum"`);
    await queryRunner.query(`DROP TYPE "public"."transaction_type_enum"`);
  }
}
