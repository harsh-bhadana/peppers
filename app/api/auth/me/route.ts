import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth/session";
import { createRequestId } from "@/lib/errors";

export const dynamic = "force-dynamic";

export async function GET() {
  const requestId = createRequestId();
  const session = await getSessionFromCookies();

  if (!session) {
    return NextResponse.json(
      { authenticated: false, user: null, requestId },
      { status: 200, headers: { "x-request-id": requestId } }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: {
        id: session.userId,
        phone: session.phone,
        name: session.name,
        role: session.role,
      },
      requestId,
    },
    { status: 200, headers: { "x-request-id": requestId } }
  );
}
