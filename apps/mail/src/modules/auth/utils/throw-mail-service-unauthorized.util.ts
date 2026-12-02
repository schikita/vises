import { HttpException, HttpStatus } from '@nestjs/common';

/** Missing/invalid/empty-config mail service API key → 401 `{ detail }`. */
export const throwMailServiceUnauthorized = (): never => {
  throw new HttpException(
    { detail: 'Unauthorized' },
    HttpStatus.UNAUTHORIZED,
  );
};
