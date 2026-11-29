import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * ITA-001: additive `italy_vms_runs` table for Italy VMS start-form runs.
 * Does not alter Spain/BLS tables. Rollback drops this table only.
 */
export class CreateItalyVmsRuns1795000000000 implements MigrationInterface {
  name = 'CreateItalyVmsRuns1795000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "italy_vms_runs" (
        "id" character varying(40) NOT NULL,
        "status" character varying(32) NOT NULL,
        "payload_json" jsonb NOT NULL,
        "automation_json" jsonb,
        "triggered_by_user_id" character varying(40),
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_italy_vms_runs_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_italy_vms_runs_created_at"
      ON "italy_vms_runs" ("created_at" DESC)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "italy_vms_runs"`);
  }
}
