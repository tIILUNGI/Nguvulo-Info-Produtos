import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  const uploadDir = join(process.cwd(), 'uploads');
  if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true });
  app.useStaticAssets(uploadDir, { prefix: '/uploads/' });

  configureApp(app, { swagger: true });
  app.enableShutdownHooks();

  const port = Number(config.get<string>('API_PORT', '4000'));
  await app.listen(port);
  logger.log(`API disponível em http://localhost:${port}/api/v1`);
  logger.log(`Documentação Swagger em http://localhost:${port}/docs`);
}

void bootstrap();
