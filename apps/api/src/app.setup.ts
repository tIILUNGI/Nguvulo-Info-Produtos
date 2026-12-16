import {
  BadRequestException,
  ValidationPipe,
  type ValidationError,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

function flattenValidationErrors(errors: ValidationError[]): string[] {
  const messages: string[] = [];

  for (const error of errors) {
    if (error.constraints) {
      messages.push(...Object.values(error.constraints));
    }
    if (error.children && error.children.length > 0) {
      messages.push(...flattenValidationErrors(error.children));
    }
  }

  return messages;
}

export function configureApp(
  app: NestExpressApplication,
  options: { swagger?: boolean } = {},
): void {
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api/v1');
  app.disable('x-powered-by');
  app.set('trust proxy', config.get<string>('TRUST_PROXY', 'loopback'));

  const allowedOrigins = config
    .get<string>('WEB_URL', 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });
  app.use(helmet());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      stopAtFirstError: true,
      exceptionFactory: (errors) => {
        const messages = flattenValidationErrors(errors);
        return new BadRequestException({
          statusCode: 400,
          error: 'Bad Request',
          message: messages[0] ?? 'Os dados enviados são inválidos.',
          errors: messages,
        });
      },
    }),
  );

  if (options.swagger) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Digital Commerce Ecosystem API')
      .setDescription(
        'API versionada da plataforma de comércio digital e economia criativa.',
      )
      .setVersion('0.2.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('docs', app, document);
  }
}
