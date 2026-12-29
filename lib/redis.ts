import { Redis } from "@upstash/redis";
import { getEnv, isRedisConfigured } from "./env";

let redisInstance: Redis | null = null;

/** Returns a lazy Upstash Redis REST client, or null when env vars are not set. */
export function getRedis(): Redis | null {
  if (!isRedisConfigured()) return null;
  if (redisInstance) return redisInstance;

  const env = getEnv();
  redisInstance = new Redis({
    url: env.UPSTASH_REDIS_REST_URL!,
    token: env.UPSTASH_REDIS_REST_TOKEN!,
  });
  return redisInstance;
}
