import { NextResponse } from "next/server";
import { clearSessionCookie, destroySessionFromCookies } from "@/lib/auth/session";
import { createRequestId } from "@/lib/errors";

export async function POST() {
  const requestId = createRequestId();
  await destroySessionFromCookies();

  const response = NextResponse.json(
    { ok: true, requestId },
    { status: 200, headers: { "x-request-id": requestId } }
  );
  clearSessionCookie(response);
  return response;
}
