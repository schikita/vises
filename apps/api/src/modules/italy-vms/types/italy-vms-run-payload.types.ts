import type { CreateItalyVmsRunDto } from '../dto/create-italy-vms-run.dto';

/**
 * Persisted Italy start-form payload (`payload_json`).
 * Structurally the create-body shape; TypeORM stores plain jsonb.
 */
export type ItalyVmsRunPayload = CreateItalyVmsRunDto;
