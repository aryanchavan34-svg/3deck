import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(currentDir, '../../../.env') });
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_ORIGIN: z.string().url(),
  SESSION_SECRET: z.string().min(32),
  COOKIE_SECURE: z.string().default('false'),
  SPOTIFY_CLIENT_ID: z.string().min(1),
});

export const env = schema.parse(process.env);
export const isProduction = env.NODE_ENV === 'production';
