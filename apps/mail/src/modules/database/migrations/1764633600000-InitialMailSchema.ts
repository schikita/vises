import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * MAIL-TASK-003: initial `vises_mail` schema — mailboxes, mail_messages,
 * mail_attachments. Additive only; down drops these three tables.
 * Indexes match 04-plan.md (§ IDs / Indexes).
 */
export class InitialMailSchema1764633600000 implements MigrationInterface {
  name = 'InitialMailSchema1764633600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "mailboxes" (
        "id" character varying(40) NOT NULL,
        "local_part" character varying(64) NOT NULL,
        "domain" character varying(255) NOT NULL,
        "address" character varying(320) NOT NULL,
        "owner_external_id" character varying(200) NOT NULL,
        "owner_label" character varying(200),
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        "archived_at" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "PK_mailboxes_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_mailboxes_domain_local_part" UNIQUE ("domain", "local_part")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_mailboxes_owner_external_id"
      ON "mailboxes" ("owner_external_id")
    `);

    await queryRunner.query(`
      CREATE TABLE "mail_messages" (
        "id" character varying(40) NOT NULL,
        "mailbox_id" character varying(40) NOT NULL,
        "from_address" character varying(320) NOT NULL,
        "to_address" character varying(320) NOT NULL,
        "subject" character varying(998) NOT NULL DEFAULT '',
        "message_id" character varying(998),
        "date" TIMESTAMP WITH TIME ZONE,
        "text_body" text,
        "html_body" text,
        "read_at" TIMESTAMP WITH TIME ZONE,
        "archived_at" TIMESTAMP WITH TIME ZONE,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        "received_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_mail_messages_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_mail_messages_mailbox_id"
          FOREIGN KEY ("mailbox_id") REFERENCES "mailboxes"("id")
          ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_mail_messages_mailbox_id_received_at"
      ON "mail_messages" ("mailbox_id", "received_at" DESC)
    `);

    await queryRunner.query(`
      CREATE TABLE "mail_attachments" (
        "id" character varying(40) NOT NULL,
        "message_id" character varying(40) NOT NULL,
        "filename" character varying(255) NOT NULL,
        "content_type" character varying(200) NOT NULL,
        "size_bytes" integer NOT NULL,
        "storage_path" character varying(1000) NOT NULL,
        CONSTRAINT "PK_mail_attachments_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_mail_attachments_message_id"
          FOREIGN KEY ("message_id") REFERENCES "mail_messages"("id")
          ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_mail_attachments_message_id"
      ON "mail_attachments" ("message_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "mail_attachments"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "mail_messages"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "mailboxes"`);
  }
}
