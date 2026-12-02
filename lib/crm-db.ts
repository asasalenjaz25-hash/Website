import "server-only";
import { neon } from "@neondatabase/serverless";

type CrmDb = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
};

let client: CrmDb | null = null;

export function getCrmDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  client ??= neon<false, false>(connectionString, { fetchOptions: { cache: "no-store" } }) as unknown as CrmDb;
  return client;
}
