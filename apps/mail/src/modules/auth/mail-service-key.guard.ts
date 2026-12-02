import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqualString } from '../../shared/utils';
import type { AppEnv } from '../config';
import {
  MAIL_SERVICE_API_KEY_ENV,
  MAIL_SERVICE_API_KEY_HEADER_LOWER,
} from './constants';
import { throwMailServiceUnauthorized } from './utils';

/**
 * Static API-key gate for mailbox/message routes (DEC-AUTH).
 * Header: `X-Mail-Service-Key`. Missing/invalid/empty-config → 401.
 */
@Injectable()
export class MailServiceKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService<AppEnv, true>) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | string[] | undefined>;
    }>();

    const rawHeader = request.headers[MAIL_SERVICE_API_KEY_HEADER_LOWER];
    const provided = Array.isArray(rawHeader)
      ? (rawHeader[0] ?? '').trim()
      : (rawHeader ?? '').trim();

    const expected = this.config
      .get(MAIL_SERVICE_API_KEY_ENV, { infer: true })
      .trim();

    if (!expected || !provided || !timingSafeEqualString(provided, expected)) {
      return throwMailServiceUnauthorized();
    }

    return true;
  }
}
