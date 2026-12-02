import { Column, Entity, Index, PrimaryColumn, Unique } from 'typeorm';

/**
 * Long-lived mailbox address owned by an opaque external id (spec §5.1).
 * Soft-archive via `archivedAt` only (DEC-SOFTDELETE).
 */
@Entity({ name: 'mailboxes' })
@Unique(['domain', 'localPart'])
@Index(['ownerExternalId'])
export class Mailbox {
  @PrimaryColumn({ type: 'varchar', length: 40 })
  id!: string;

  @Column({ name: 'local_part', type: 'varchar', length: 64 })
  localPart!: string;

  @Column({ type: 'varchar', length: 255 })
  domain!: string;

  @Column({ type: 'varchar', length: 320 })
  address!: string;

  @Column({ name: 'owner_external_id', type: 'varchar', length: 200 })
  ownerExternalId!: string;

  @Column({
    name: 'owner_label',
    type: 'varchar',
    length: 200,
    nullable: true,
  })
  ownerLabel!: string | null;

  @Column({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'NOW()',
  })
  createdAt!: Date;

  @Column({
    name: 'archived_at',
    type: 'timestamptz',
    nullable: true,
  })
  archivedAt!: Date | null;
}
