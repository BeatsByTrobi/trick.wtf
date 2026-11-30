import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

interface DbGlobal {
  __trickPgPool?: pg.Pool;
  __trickPglite?: Promise<PGlite>;
  __trickSeeded?: Promise<void>;
}

const globalForDb = globalThis as unknown as DbGlobal;

function getDatabaseUrl(): string {
  return process.env.DATABASE_URL?.trim() ?? "";
}

function shouldUseMemoryPglite(): boolean {
  return (
    process.env.NODE_ENV === "test" ||
    process.env.PGLITE_MEMORY === "true" ||
    process.env.NEXT_PHASE === "phase-production-build"
  );
}

async function applyMigrationsToPglite(db: PGlite): Promise<void> {
  await db.exec(
    "CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())",
  );
  const existing = await db.query<{ name: string }>("SELECT name FROM schema_migrations");
  const applied = new Set(existing.rows.map((row) => row.name));
  const migrationsDir = path.join(process.cwd(), "migrations");
  const files = (await readdir(migrationsDir).catch(() => []))
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const file of files) {
    if (applied.has(file)) {
      continue;
    }
    const content = await readFile(path.join(migrationsDir, file), "utf8");
    await db.exec(content);
    await db.query("INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT DO NOTHING", [file]);
  }
}

async function createPgliteInstance(): Promise<PGlite> {
  let db: PGlite;
  if (shouldUseMemoryPglite()) {
    db = new PGlite();
  } else {
    const dataDir = process.env.PGLITE_DATA_DIR?.trim() || path.join(process.cwd(), ".data", "pglite");
    try {
      await mkdir(dataDir, { recursive: true });
      db = new PGlite(dataDir);
      await db.waitReady;
    } catch {
      db = new PGlite();
    }
  }
  await db.waitReady;
  await applyMigrationsToPglite(db);
  return db;
}

export async function getPglite(): Promise<PGlite> {
  if (!globalForDb.__trickPglite) {
    globalForDb.__trickPglite = createPgliteInstance().catch((error: unknown) => {
      globalForDb.__trickPglite = undefined;
      throw error;
    });
  }
  return globalForDb.__trickPglite;
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const databaseUrl = getDatabaseUrl();
  if (databaseUrl !== "") {
    globalForDb.__trickPgPool ??= new pg.Pool({
      connectionString: databaseUrl,
      max: 10,
    });
    const result = await globalForDb.__trickPgPool.query(text, params);
    return result.rows as T[];
  }

  const db = await getPglite();
  const result = await db.query<T>(text, params);
  return result.rows;
}

export async function resetLocalDatabaseForTests(): Promise<void> {
  if (globalForDb.__trickPglite) {
    const db = await globalForDb.__trickPglite;
    await db.close().catch(() => undefined);
    globalForDb.__trickPglite = undefined;
  }
  globalForDb.__trickSeeded = undefined;
}

export function getSeedPromise(): Promise<void> | undefined {
  return globalForDb.__trickSeeded;
}

export function setSeedPromise(promise: Promise<void> | undefined): void {
  globalForDb.__trickSeeded = promise;
}
