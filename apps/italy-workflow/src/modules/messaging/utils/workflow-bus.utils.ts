import type {
  ItalyWorkflowAbortPayload,
  ItalyWorkflowRunPayload,
  MessageEnvelope,
} from '@vises/contracts';

const ABORT_REASONS = new Set(['pause', 'cancel', 'supersede']);

/** True when value looks like a MessageEnvelope (reject bare payloads). */
export const isMessageEnvelope = (
  value: unknown,
): value is MessageEnvelope => {
  if (value == null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.correlationId === 'string' &&
    record.correlationId.trim().length > 0 &&
    'payload' in record
  );
};

/** Structural check that bus payload has required Italy workflow input fields. */
export const isItalyWorkflowRunPayload = (
  value: unknown,
): value is ItalyWorkflowRunPayload => {
  if (value == null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.visaCenter === 'string' &&
    record.visaCenter.trim().length > 0 &&
    typeof record.visaType === 'string' &&
    record.visaType.trim().length > 0 &&
    typeof record.applicantCount === 'number' &&
    Number.isFinite(record.applicantCount) &&
    record.passport != null &&
    typeof record.passport === 'object' &&
    !Array.isArray(record.passport) &&
    record.tripData != null &&
    typeof record.tripData === 'object' &&
    !Array.isArray(record.tripData) &&
    record.residence != null &&
    typeof record.residence === 'object' &&
    !Array.isArray(record.residence) &&
    record.applicantOutcome != null &&
    typeof record.applicantOutcome === 'object' &&
    !Array.isArray(record.applicantOutcome)
  );
};

/** Structural check for Italy abort payload (reason required; ids optional). */
export const isItalyWorkflowAbortPayload = (
  value: unknown,
): value is ItalyWorkflowAbortPayload => {
  if (value == null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.reason === 'string' && ABORT_REASONS.has(record.reason)
  );
};
