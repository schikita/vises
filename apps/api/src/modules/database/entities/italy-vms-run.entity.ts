import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import type { ItalyVmsAutomationSummary } from '../../italy-vms/types/italy-vms-automation.types';
import type { ItalyVmsRunPayload } from '../../italy-vms/types/italy-vms-run-payload.types';
import type { ItalyVmsRunStatus } from '../../italy-vms/types/italy-vms-run-status.types';

/**
 * Durable Italy VMS start-form run (italy-api ITA-001).
 * Payload is plaintext jsonb in v1 (plan OQ-3); do not log PII from payload_json.
 */
@Entity({ name: 'italy_vms_runs' })
export class ItalyVmsRun {
  @PrimaryColumn({ type: 'varchar', length: 40 })
  id!: string;

  @Column({ type: 'varchar', length: 32 })
  status!: ItalyVmsRunStatus;

  @Column({ name: 'payload_json', type: 'jsonb' })
  payloadJson!: ItalyVmsRunPayload;

  @Column({ name: 'automation_json', type: 'jsonb', nullable: true })
  automationJson!: ItalyVmsAutomationSummary | null;

  @Column({
    name: 'triggered_by_user_id',
    type: 'varchar',
    length: 40,
    nullable: true,
  })
  triggeredByUserId!: string | null;

  @Index()
  @Column({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'NOW()',
  })
  createdAt!: Date;

  @Column({
    name: 'updated_at',
    type: 'timestamptz',
    default: () => 'NOW()',
  })
  updatedAt!: Date;
}
