import { z } from 'zod';

/**
 * Mail app env bag validated at Nest ConfigModule boot.
 * Keys must be present (may be empty string where operators fill later).
 */
export const appEnvSchema = z.object({
  NODE_ENV: z.string(),
  POSTGRES_USER: z.string(),
  POSTGRES_PASSWORD: z.string(),
  /**
   * Dedicated mail database name on `mail-db` (DEC-DB).
   * Expected value `vises_mail`; role should be mail-owned (not shared api `vises`).
   */
  POSTGRES_DB: z.string(),
  DATABASE_URL: z.string(),
  /**
   * Static API key for mailbox/message routes (DEC-AUTH).
   * Header: `X-Mail-Service-Key`. Empty allowed at boot; requests fail-closed 401.
   * Never commit a real key — use `*.example` placeholders only.
   */
  VISES_MAIL_SERVICE_API_KEY: z.string(),
  /** Mailbox domain (local placeholder until OQ-001). */
  MAIL_DOMAIN: z.string().trim().min(1),
  /** Root directory for attachment bytes on disk (DEC-MESSAGES). */
  MAIL_ATTACHMENTS_DIR: z.string().trim().min(1),
  /** SMTP inbound listen host (wired in later tasks). */
  MAIL_SMTP_LISTEN_HOST: z.string().trim().min(1),
  /** SMTP inbound listen port (positive integer string). */
  MAIL_SMTP_LISTEN_PORT: z.string().refine(
    (value) => {
      const trimmed = value.trim();
      if (!/^\d+$/.test(trimmed)) {
        return false;
      }
      const port = Number(trimmed);
      return Number.isInteger(port) && port > 0 && port <= 65535;
    },
    { message: 'must be an integer port 1–65535' },
  ),
  /** HTTP listen port (default 8103). */
  MAIL_HTTP_PORT: z.string().refine(
    (value) => {
      const trimmed = value.trim();
      if (!/^\d+$/.test(trimmed)) {
        return false;
      }
      const port = Number(trimmed);
      return Number.isInteger(port) && port > 0 && port <= 65535;
    },
    { message: 'must be an integer port 1–65535' },
  ),
});
