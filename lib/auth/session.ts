import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getRedis } from "../redis";

export const SESSION_COOKIE_NAME = "peppers_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionData {
  userId: string;
  phone: string;
  name: string | null;
  role: "customer" | "admin";
  createdAt: string;
}

function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function sessionKey(tokenHash: string): string {
  return `peppers:session:${tokenHash}`;
}

export async function createSession(
  data: Omit<SessionData, "createdAt">
): Promise<{ token: string; session: SessionData }> {
  const redis = getRedis();
  if (!redis) {
    throw new Error("Redis is not configured.");
  }

  const token = crypto.randomBytes(32).toString("base64url");
  const session: SessionData = {
    ...data,
    createdAt: new Date().toISOString(),
  };

  await redis.set(sessionKey(hashSessionToken(token)), session, {
    ex: SESSION_TTL_SECONDS,
  });

  return { token, session };
}

export function attachSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionFromCookies(): Promise<SessionData | null> {
  const redis = getRedis();
  if (!redis) return null;

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await redis.get<SessionData>(
    sessionKey(hashSessionToken(token))
  );
  return session ?? null;
}

export async function destroySessionFromCookies(): Promise<void> {
  const redis = getRedis();
  if (!redis) return;

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return;

  await redis.del(sessionKey(hashSessionToken(token)));
}
