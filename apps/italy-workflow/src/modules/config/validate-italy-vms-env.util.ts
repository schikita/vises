import { italyVmsEnvSchema } from './italy-vms-env.schema';
import type { ItalyVmsEnv } from './italy-vms-env.types';

const isPlainRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isItalyVmsEnv = (value: unknown): value is ItalyVmsEnv => {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    typeof value.PORT === 'number' &&
    Number.isInteger(value.PORT) &&
    typeof value.ITALY_VMS_FORM_URL === 'string' &&
    value.ITALY_VMS_FORM_URL.length > 0 &&
    typeof value.ITALY_VMS_HEADED === 'boolean' &&
    typeof value.MAIL_SERVICE_URL === 'string' &&
    value.MAIL_SERVICE_URL.length > 0 &&
    typeof value.VISES_MAIL_SERVICE_API_KEY === 'string' &&
    value.VISES_MAIL_SERVICE_API_KEY.length > 0
  );
};

export const validateItalyVmsEnv = (env: Record<string, unknown>): ItalyVmsEnv => {
  const parsed = italyVmsEnvSchema.safeParse({
    PORT: env.PORT,
    ITALY_VMS_FORM_URL: env.ITALY_VMS_FORM_URL,
    ITALY_VMS_HEADED: env.ITALY_VMS_HEADED,
    MAIL_SERVICE_URL: env.MAIL_SERVICE_URL,
    VISES_MAIL_SERVICE_API_KEY: env.VISES_MAIL_SERVICE_API_KEY,
  });
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue): string => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment: ${details}`);
  }
  if (!isItalyVmsEnv(parsed.data)) {
    throw new Error('Invalid environment: parsed env did not match ItalyVmsEnv');
  }
  return parsed.data;
};

export const readItalyVmsListenPort = (value: unknown): number => {
  if (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value > 0 &&
    value <= 65535
  ) {
    return value;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    if (parsed > 0 && parsed <= 65535) {
      return parsed;
    }
  }
  return 8102;
};
