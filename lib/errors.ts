import crypto from "node:crypto";
import { NextResponse } from "next/server";

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "COOLDOWN_ACTIVE"
  | "INVALID_OTP"
  | "OTP_EXPIRED"
  | "OTP_LOCKED"
  | "SERVICE_UNAVAILABLE"
  | "INTERNAL_ERROR";

export function createRequestId(): string {
  return crypto.randomUUID();
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function apiError(
  status: number,
  code: ApiErrorCode,
  message: string,
  options?: {
    requestId?: string;
    fieldErrors?: Record<string, string[] | undefined>;
    headers?: HeadersInit;
  }
) {
  const requestId = options?.requestId ?? createRequestId();
  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(options?.fieldErrors ? { fieldErrors: options.fieldErrors } : {}),
        requestId,
      },
    },
    {
      status,
      headers: {
        "x-request-id": requestId,
        ...options?.headers,
      },
    }
  );
}
