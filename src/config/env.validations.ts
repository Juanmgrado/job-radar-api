import { z } from 'zod';

const envSehema = z.object({
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(5432),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_NAME: z.string().min(1),
  PORT: z.coerce.number().int().positive().default(3000),
});

export type Env = z.infer<typeof envSehema>;

export function validateEnv(config: Record<string, unknown>): Env {
  const result = envSehema.safeParse(config);
  if (!result.success) {
    throw new Error(
      `Enviroment variables are not valid:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}
