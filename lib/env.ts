import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
  AUTH_SECRET: z.string().min(16).optional(),
  SMS_PROVIDER: z.enum(["sandbox", "twilio", "msg91"]).default("sandbox"),
  SEARCH_PROVIDER: z.enum(["algolia", "postgres", "elasticsearch"]).default("algolia"),
  NEXT_PUBLIC_ALGOLIA_APP_ID: z.string().min(1).optional(),
  NEXT_PUBLIC_ALGOLIA_SEARCH_KEY: z.string().min(1).optional(),
  ALGOLIA_ADMIN_API_KEY: z.string().min(1).optional(),
  ELASTICSEARCH_URL: z.string().url().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

/** Parses and caches server environment variables without throwing during static builds. */
export function getEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;
  const parsed = serverEnvSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL || undefined,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL || undefined,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN || undefined,
    AUTH_SECRET: process.env.AUTH_SECRET || undefined,
    SMS_PROVIDER: process.env.SMS_PROVIDER || undefined,
    SEARCH_PROVIDER: process.env.SEARCH_PROVIDER || undefined,
    NEXT_PUBLIC_ALGOLIA_APP_ID: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || undefined,
    NEXT_PUBLIC_ALGOLIA_SEARCH_KEY: process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY || undefined,
    ALGOLIA_ADMIN_API_KEY: process.env.ALGOLIA_ADMIN_API_KEY || undefined,
    ELASTICSEARCH_URL: process.env.ELASTICSEARCH_URL || undefined,
  });

  if (!parsed.success) {
    console.warn("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
    cachedEnv = {
      SMS_PROVIDER: "sandbox",
      SEARCH_PROVIDER: "algolia",
    };
    return cachedEnv;
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export function isRedisConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN);
}

export function isDbConfigured(): boolean {
  return Boolean(getEnv().DATABASE_URL);
}

export function isAlgoliaConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.NEXT_PUBLIC_ALGOLIA_APP_ID && env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY);
}
