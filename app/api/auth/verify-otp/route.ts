import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { normalizeIndianPhone, verifyOtp } from "@/lib/auth/otp";
import { attachSessionCookie, createSession } from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";
import { isRedisConfigured } from "@/lib/env";
import { apiError, createRequestId, getClientIp } from "@/lib/errors";
import { checkRateLimit } from "@/lib/ratelimit";

const verifyOtpSchema = z.object({
  phone: z.string().trim().min(10).max(16),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "OTP must be a 6-digit code."),
});

export async function POST(request: Request) {
  const requestId = createRequestId();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON request body.", { requestId });
  }

  const parsed = verifyOtpSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(400, "VALIDATION_ERROR", "Please provide a valid phone number and 6-digit OTP.", {
      requestId,
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
  }

  const phone = normalizeIndianPhone(parsed.data.phone);
  if (!phone) {
    return apiError(400, "VALIDATION_ERROR", "Invalid +91 Indian mobile number.", {
      requestId,
      fieldErrors: { phone: ["Invalid Indian mobile number."] },
    });
  }

  if (!isRedisConfigured()) {
    return apiError(
      503,
      "SERVICE_UNAVAILABLE",
      "Authentication service is not configured yet. Please configure Upstash Redis environment variables.",
      { requestId }
    );
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit("otp_verify", `ip:${ip}:${phone}`, {
    failClosedWhenUnavailable: true,
  });

  if (!limit.allowed) {
    const retryAfter = Math.max(1, Math.ceil((limit.reset - Date.now()) / 1000));
    return apiError(
      429,
      "RATE_LIMITED",
      "Too many verification attempts. Please try again shortly.",
      {
        requestId,
        headers: { "Retry-After": String(retryAfter) },
      }
    );
  }

  const verification = await verifyOtp(phone, parsed.data.code);
  if (!verification.ok) {
    if (verification.reason === "UNAVAILABLE") {
      return apiError(503, "SERVICE_UNAVAILABLE", "OTP verification service unavailable.", { requestId });
    }
    if (verification.reason === "EXPIRED") {
      return apiError(400, "OTP_EXPIRED", "OTP has expired or was not requested.", { requestId });
    }
    if (verification.reason === "LOCKED") {
      return apiError(429, "OTP_LOCKED", "Too many invalid attempts. Please request a new OTP.", { requestId });
    }
    return apiError(401, "INVALID_OTP", "Incorrect OTP. Please try again.", { requestId });
  }

  try {
    let userId = `tmp_${crypto.createHash("sha256").update(phone).digest("hex").slice(0, 16)}`;
    let name: string | null = null;
    let role: "customer" | "admin" = "customer";

    const db = getDb();
    if (db) {
      const existing = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.phone, phone))
        .limit(1);

      if (existing[0]) {
        userId = existing[0].id;
        name = existing[0].name;
        role = existing[0].role;
      } else {
        const newId = crypto.randomUUID();
        const inserted = await db
          .insert(schema.users)
          .values({ id: newId, phone, role: "customer" })
          .returning();
        if (inserted[0]) {
          userId = inserted[0].id;
          name = inserted[0].name;
          role = inserted[0].role;
        }
      }
    }

    const { token, session } = await createSession({ userId, phone, name, role });
    const response = NextResponse.json(
      {
        ok: true,
        user: {
          id: session.userId,
          phone: session.phone,
          name: session.name,
          role: session.role,
        },
        requestId,
      },
      {
        status: 200,
        headers: { "x-request-id": requestId },
      }
    );
    attachSessionCookie(response, token);
    return response;
  } catch (err) {
    console.error("Failed to verify OTP and create session:", err);
    return apiError(500, "INTERNAL_ERROR", "Unable to sign you in right now.", { requestId });
  }
}
