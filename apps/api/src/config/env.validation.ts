import { z } from 'zod';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    API_PORT: z.coerce.number().int().positive().default(4000),
    WEB_URL: z.string().url().default('http://localhost:3000'),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL é obrigatória.'),
    JWT_ACCESS_SECRET: z
      .string()
      .min(32, 'JWT_ACCESS_SECRET deve ter pelo menos 32 caracteres.'),
    JWT_REFRESH_SECRET: z
      .string()
      .min(32, 'JWT_REFRESH_SECRET deve ter pelo menos 32 caracteres.'),
    JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
    AUTH_EXPOSE_RESET_LINK: z.enum(['true', 'false']).optional(),
    PAYMENTS_PROVIDER: z.enum(['demo']).default('demo'),
    TRUST_PROXY: z.string().default('loopback'),
  })
  .passthrough();

export function validateEnv(config: Record<string, unknown>) {
  const parsed = envSchema.safeParse(config);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Configuração de ambiente inválida: ${details}`);
  }

  return { ...config, ...parsed.data };
}
