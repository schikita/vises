/**
 * One-shot local seed for MAIL-TASK-005 verification (no SMTP).
 *
 * Usage (from repo root, with mail DB up and migrations applied):
 *   pnpm --filter @vises/mail run seed:local-demo -- <mailboxId>
 *
 * Calls MessagesService.seedLocalDemo only — not an HTTP route.
 * Prints mailboxId / messageId / attachmentId JSON for curl follow-ups.
 */
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { MAIL_SKIP_SMTP_LISTEN_ENV } from '../modules/inbound-smtp/constants';
import { MessagesService } from '../modules/messages/messages.service';

const run = async (): Promise<void> => {
  const mailboxId = process.argv[2]?.trim();
  if (!mailboxId) {
    process.stderr.write(
      'Usage: pnpm --filter @vises/mail run seed:local-demo -- <mailboxId>\n',
    );
    process.exitCode = 1;
    return;
  }

  // Avoid EADDRINUSE when seed runs while `start:dev` already holds SMTP.
  process.env[MAIL_SKIP_SMTP_LISTEN_ENV] = '1';

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    const messagesService = app.get(MessagesService);
    const result = await messagesService.seedLocalDemo(mailboxId);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } finally {
    await app.close();
  }
};

void run();
