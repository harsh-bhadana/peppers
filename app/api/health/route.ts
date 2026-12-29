import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { getRedis } from "@/lib/redis";
import { isAlgoliaConfigured, isDbConfigured, isRedisConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const services: Record<string, "ok" | "unconfigured" | "error"> = {
    database: isDbConfigured() ? "ok" : "unconfigured",
    redis: isRedisConfigured() ? "ok" : "unconfigured",
    search: isAlgoliaConfigured() ? "ok" : "unconfigured",
  };

  const db = getDb();
  if (db) {
    try {
      await db.execute(sql`select 1`);
      services.database = "ok";
    } catch {
      services.database = "error";
    }
  }

  const redis = getRedis();
  if (redis) {
    try {
      await redis.ping();
      services.redis = "ok";
    } catch {
      services.redis = "error";
    }
  }

  const hasError = Object.values(services).includes("error");

  return NextResponse.json(
    {
      status: hasError ? "degraded" : "ok",
      timestamp: new Date().toISOString(),
      services,
    },
    { status: hasError ? 503 : 200 }
  );
}
