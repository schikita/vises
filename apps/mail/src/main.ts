import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import type { AppEnv } from './modules/config';
import { DetailExceptionFilter } from './shared/filters/detail-exception.filter';

const DEFAULT_MAIL_HTTP_PORT = 8103;

const bootstrap = async (): Promise<void> => {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    logger: ['fatal', 'error', 'warn', 'log', 'debug', 'verbose'],
  });

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: '*',
    credentials: false,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new DetailExceptionFilter());

  const config = app.get(ConfigService<AppEnv, true>);
  const portRaw = config.get('MAIL_HTTP_PORT', { infer: true });
  const port = Number(portRaw) || DEFAULT_MAIL_HTTP_PORT;

  await app.listen(port, '0.0.0.0');
};

void bootstrap();
