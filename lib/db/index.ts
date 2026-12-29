import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { getEnv, isDbConfigured } from "../env";
import * as schema from "./schema";

let dbInstance: NeonHttpDatabase<typeof schema> | null = null;

/** Returns a lazy Neon HTTP Drizzle client, or null when DATABASE_URL is not configured. */
export function getDb(): NeonHttpDatabase<typeof schema> | null {
  if (!isDbConfigured()) return null;
  if (dbInstance) return dbInstance;

  const env = getEnv();
  const sql = neon(env.DATABASE_URL!);
  dbInstance = drizzle(sql, { schema });
  return dbInstance;
}

export { schema };
