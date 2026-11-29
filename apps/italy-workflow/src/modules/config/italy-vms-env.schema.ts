import { z } from 'zod';

export const italyVmsEnvSchema = z.object({
  PORT: z.preprocess((value: unknown): unknown => {
    if (value === undefined || value === null || value === '') {
      return 8102;
    }
    if (typeof value === 'number') {
      return value;
    }
    if (typeof value === 'string' && value.trim() !== '') {
      return Number(value.trim());
    }
    return value;
  }, z.number().int().min(1).max(65535)),
  ITALY_VMS_FORM_URL: z
    .string()
    .trim()
    .min(1)
    .refine(
      (value: string): boolean => {
        try {
          const parsed = new URL(value);
          return (
            (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
            parsed.hostname !== ''
          );
        } catch {
          return false;
        }
      },
      { message: 'must be an absolute http or https URL' },
    ),
  ITALY_VMS_HEADED: z.preprocess(
    (value: unknown): boolean => value === true || value === 'true',
    z.boolean(),
  ),
});
