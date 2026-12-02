import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

type DetailBody = { detail: string | Array<{ msg: string }> };

/**
 * Maps Nest/HTTP exceptions to FastAPI-compatible `{ detail }` JSON (DEC-ERRORS).
 */
@Catch()
export class DetailExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const body: DetailBody = { detail: this.toDetail(exception) };
    response.status(status).json(body);
  }

  private toDetail(exception: unknown): string | Array<{ msg: string }> {
    if (!(exception instanceof HttpException)) {
      if (exception instanceof Error && exception.message) {
        return exception.message;
      }
      return 'Internal server error';
    }

    const payload = exception.getResponse();

    if (typeof payload === 'string') {
      return payload;
    }

    if (payload && typeof payload === 'object') {
      const obj = payload as Record<string, unknown>;

      if (typeof obj.detail === 'string' || Array.isArray(obj.detail)) {
        return obj.detail as string | Array<{ msg: string }>;
      }

      const message = obj.message;
      if (typeof message === 'string') {
        return message;
      }
      if (Array.isArray(message)) {
        const msgs = message.map((item) => {
          if (typeof item === 'string') {
            return { msg: item };
          }
          if (item && typeof item === 'object' && 'msg' in item) {
            return { msg: String((item as { msg: unknown }).msg) };
          }
          return { msg: String(item) };
        });
        if (msgs.length === 1) {
          return msgs[0].msg;
        }
        if (msgs.every((m) => typeof m.msg === 'string')) {
          return msgs.map((m) => m.msg).join('; ');
        }
        return msgs;
      }
    }

    return exception.message || 'Error';
  }
}
