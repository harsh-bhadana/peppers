import { Ratelimit } from "@upstash/ratelimit";
import { getRedis } from "./redis";

export type RateLimitScope =
  | "otp_send"
  | "otp_verify"
  | "search"
  | "contact"
  | "orders";

const limiterCache = new Map<RateLimitScope, Ratelimit>();

const LIMIT_CONFIG: Record<
  RateLimitScope,
  { tokens: number; window: `${number} ${"s" | "m" | "h" | "d"}` }
> = {
  otp_send: { tokens: 3, window: "10 m" },
  otp_verify: { tokens: 5, window: "5 m" },
  search: { tokens: 60, window: "1 m" },
  contact: { tokens: 3, window: "1 h" },
  orders: { tokens: 10, window: "10 m" },
};

function getLimiter(scope: RateLimitScope): Ratelimit | null {
  const redis = getRedis();
  if (!redis) return null;

  const existing = limiterCache.get(scope);
  if (existing) return existing;

  const config = LIMIT_CONFIG[scope];
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(config.tokens, config.window),
    analytics: true,
    prefix: `peppers:rl:${scope}`,
  });
  limiterCache.set(scope, limiter);
  return limiter;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  reset: number;
  skipped?: boolean;
}

/**
 * Checks sliding-window rate limit in Upstash Redis.
 * If Redis is not configured yet, fails closed for auth scopes only when explicitly requested.
 */
export async function checkRateLimit(
  scope: RateLimitScope,
  identifier: string,
  options?: { failClosedWhenUnavailable?: boolean }
): Promise<RateLimitResult> {
  const limiter = getLimiter(scope);
  const fallbackLimit = LIMIT_CONFIG[scope].tokens;

  if (!limiter) {
    if (options?.failClosedWhenUnavailable) {
      return {
        allowed: false,
        limit: fallbackLimit,
        remaining: 0,
        reset: Date.now() + 60_000,
        skipped: true,
      };
    }
    return {
      allowed: true,
      limit: fallbackLimit,
      remaining: fallbackLimit,
      reset: Date.now() + 60_000,
      skipped: true,
    };
  }

  const res = await limiter.limit(identifier);
  return {
    allowed: res.success,
    limit: res.limit,
    remaining: res.remaining,
    reset: res.reset,
  };
}
