import crypto from "node:crypto";
import { getEnv } from "../env";
import { getRedis } from "../redis";

export const OTP_TTL_SECONDS = 300; // 5 minutes
export const OTP_COOLDOWN_SECONDS = 60; // 1 minute
export const OTP_MAX_ATTEMPTS = 5;

const INDIAN_PHONE_RE = /^(?:\+91|91|0)?([6-9]\d{9})$/;

export function normalizeIndianPhone(input: string): string | null {
  const cleaned = input.replace(/[\s\-()]/g, "");
  const match = INDIAN_PHONE_RE.exec(cleaned);
  if (!match) return null;
  return `+91${match[1]}`;
}

function getOtpSecret(): string {
  const configured = getEnv().AUTH_SECRET;
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET is required in production for OTP hashing.");
  }
  return "peppers-local-dev-only-secret-change-me";
}

function hashOtp(phoneE164: string, code: string): string {
  return crypto
    .createHmac("sha256", getOtpSecret())
    .update(`${phoneE164}:${code}`)
    .digest("hex");
}

function otpKey(phoneE164: string): string {
  return `peppers:otp:${phoneE164}`;
}

function cooldownKey(phoneE164: string): string {
  return `peppers:otp:cooldown:${phoneE164}`;
}

interface StoredOtpPayload {
  hash: string;
  attempts: number;
}

export async function isOtpCooldownActive(phoneE164: string): Promise<number> {
  const redis = getRedis();
  if (!redis) return 0;
  const ttl = await redis.ttl(cooldownKey(phoneE164));
  return ttl > 0 ? ttl : 0;
}

export function generateOtpCode(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

export async function storeOtp(phoneE164: string, code: string): Promise<void> {
  const redis = getRedis();
  if (!redis) {
    throw new Error("Redis is not configured.");
  }

  const payload: StoredOtpPayload = {
    hash: hashOtp(phoneE164, code),
    attempts: 0,
  };

  await Promise.all([
    redis.set(otpKey(phoneE164), payload, { ex: OTP_TTL_SECONDS }),
    redis.set(cooldownKey(phoneE164), "1", { ex: OTP_COOLDOWN_SECONDS }),
  ]);
}

export type VerifyOtpResult =
  | { ok: true }
  | { ok: false; reason: "EXPIRED" | "LOCKED" | "INVALID" | "UNAVAILABLE" };

export async function verifyOtp(
  phoneE164: string,
  code: string
): Promise<VerifyOtpResult> {
  const redis = getRedis();
  if (!redis) {
    return { ok: false, reason: "UNAVAILABLE" };
  }

  const key = otpKey(phoneE164);
  const stored = await redis.get<StoredOtpPayload>(key);
  if (!stored || !stored.hash) {
    return { ok: false, reason: "EXPIRED" };
  }

  if (stored.attempts >= OTP_MAX_ATTEMPTS) {
    await redis.del(key);
    return { ok: false, reason: "LOCKED" };
  }

  const expectedBuf = Buffer.from(stored.hash, "hex");
  const candidateBuf = Buffer.from(hashOtp(phoneE164, code), "hex");
  const match =
    expectedBuf.length === candidateBuf.length &&
    crypto.timingSafeEqual(expectedBuf, candidateBuf);

  if (!match) {
    const nextAttempts = stored.attempts + 1;
    if (nextAttempts >= OTP_MAX_ATTEMPTS) {
      await redis.del(key);
      return { ok: false, reason: "LOCKED" };
    }
    const remainingTtl = await redis.ttl(key);
    await redis.set(
      key,
      { hash: stored.hash, attempts: nextAttempts } satisfies StoredOtpPayload,
      { ex: remainingTtl > 0 ? remainingTtl : OTP_TTL_SECONDS }
    );
    return { ok: false, reason: "INVALID" };
  }

  await redis.del(key);
  return { ok: true };
}
