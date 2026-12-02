import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnvConfig } from "@next/env";
import { neon } from "@neondatabase/serverless";

loadEnvConfig(process.cwd());
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  process.stderr.write("DATABASE_URL is missing. Set it in .env.local or the Vercel project environment.\n");
  process.exit(1);
}

const here = path.dirname(fileURLToPath(import.meta.url));
const schema = await readFile(path.join(here, "../db/schema.sql"), "utf8");
const statements = schema.split(/;\s*(?:\r?\n|$)/).map((statement) => statement.trim()).filter(Boolean);
const sql = neon(connectionString);

for (const statement of statements) await sql.query(statement);
process.stdout.write(`CRM schema ready (${statements.length} idempotent statements).\n`);
