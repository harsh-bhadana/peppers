import { NextResponse } from "next/server";
import { z } from "zod";
import {
  generateOtpCode,
  isOtpCooldownActive,
  normalizeIndianPhone,
  OTP_COOLDOWN_SECONDS,
  OTP_TTL_SECONDS,
  storeOtp,
} from "@/lib/auth/otp";
import { isRedisConfigured } from "@/lib/env";
import { apiError, createRequestId, getClientIp } from "@/lib/errors";
import { checkRateLimit } from "@/lib/ratelimit";
import { getSmsProvider, maskPhone } from "@/lib/sms";

const sendOtpSchema = z.object({
  phone: z.string().trim().min(10, "Enter a valid 10-digit Indian mobile number.").max(16),
});

export async function POST(request: Request) {
  const requestId = createRequestId();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON request body.", { requestId });
  }

  const parsed = sendOtpSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(400, "VALIDATION_ERROR", "Please enter a valid mobile number.", {
      requestId,
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
  }

  const phone = normalizeIndianPhone(parsed.data.phone);
  if (!phone) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      "Only valid +91 Indian mobile numbers (10 digits starting with 6-9) are supported.",
      { requestId, fieldErrors: { phone: ["Invalid Indian mobile number."] } }
    );
  }

  if (!isRedisConfigured()) {
    return apiError(
      503,
      "SERVICE_UNAVAILABLE",
      "OTP service is not configured yet. Please configure Upstash Redis environment variables.",
      { requestId }
    );
  }

  const ip = getClientIp(request);
  const [ipLimit, phoneLimit] = await Promise.all([
    checkRateLimit("otp_send", `ip:${ip}`, { failClosedWhenUnavailable: true }),
    checkRateLimit("otp_send", `phone:${phone}`, { failClosedWhenUnavailable: true }),
  ]);

  if (!ipLimit.allowed || !phoneLimit.allowed) {
    const resetAt = Math.max(ipLimit.reset, phoneLimit.reset);
    const retryAfter = Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));
    return apiError(
      429,
      "RATE_LIMITED",
      "Too many OTP requests. Please wait before trying again.",
      {
        requestId,
        headers: { "Retry-After": String(retryAfter) },
      }
    );
  }

  const cooldownLeft = await isOtpCooldownActive(phone);
  if (cooldownLeft > 0) {
    return apiError(
      429,
      "COOLDOWN_ACTIVE",
      `Please wait ${cooldownLeft}s before requesting another OTP.`,
      {
        requestId,
        headers: { "Retry-After": String(cooldownLeft) },
      }
    );
  }

  try {
    const code = generateOtpCode();
    await storeOtp(phone, code);
    const smsResult = await getSmsProvider().sendOtp(phone, code);

    return NextResponse.json(
      {
        ok: true,
        phone: maskPhone(phone),
        provider: smsResult.provider,
        expiresInSeconds: OTP_TTL_SECONDS,
        resendAfterSeconds: OTP_COOLDOWN_SECONDS,
        ...(smsResult.sandboxOtp ? { sandboxOtp: smsResult.sandboxOtp } : {}),
        requestId,
      },
      {
        status: 200,
        headers: { "x-request-id": requestId },
      }
    );
  } catch (err) {
    console.error("Failed to send OTP:", err);
    return apiError(500, "INTERNAL_ERROR", "Unable to send OTP right now.", { requestId });
  }
}
