import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const url = process.env.DATABASE_URL?.trim() ?? "";
const migrationsDir = path.join(process.cwd(), "migrations");
const files = (await readdir(migrationsDir).catch(() => []))
  .filter((file) => file.endsWith(".sql"))
  .sort();

if (url === "" || files.length === 0) {
  console.log("migrate: nothing to do");
  process.exit(0);
}

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL_UNPOOLED?.trim() || url,
});

await client.connect();

try {
  await client.query("SET lock_timeout = '60s'");
  await client.query("SELECT pg_advisory_lock(7272741)");
  await client.query(
    "CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())",
  );
  const existing = await client.query("SELECT name FROM schema_migrations");
  const done = new Set(existing.rows.map((row) => row.name));

  for (const file of files.filter((item) => !done.has(item))) {
    await client.query("BEGIN");
    try {
      const content = await readFile(path.join(migrationsDir, file), "utf8");
      await client.query(content);
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file]);
      await client.query("COMMIT");
      console.log(`migrate: applied ${file}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }
} finally {
  await client.end();
}
