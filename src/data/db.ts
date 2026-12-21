// Connexion à la base libSQL (fichier SQLite en local, Turso en production).
import { createClient, type Client } from "@libsql/client";
import { migrations } from "./migrations";

export type Db = Client;

export async function openDb(url: string, authToken?: string): Promise<Db> {
  const db = createClient({ url, authToken });
  await migrate(db);
  return db;
}

async function migrate(db: Db): Promise<void> {
  await db.execute(
    "CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY)",
  );
  const applied = await db.execute("SELECT id FROM schema_migrations");
  const done = new Set(applied.rows.map((row) => String(row.id)));
  for (const migration of migrations) {
    if (done.has(migration.id)) continue;
    await db.batch(
      [
        migration.sql,
        { sql: "INSERT INTO schema_migrations (id) VALUES (?)", args: [migration.id] },
      ],
      "write",
    );
  }
}

let defaultDb: Promise<Db> | undefined;

// Base de l'application, configurée par DATABASE_URL / DATABASE_AUTH_TOKEN.
export function getDb(): Promise<Db> {
  if (!defaultDb) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("DATABASE_URL manquante : voir .env.example");
    }
    defaultDb = openDb(url, process.env.DATABASE_AUTH_TOKEN);
  }
  return defaultDb;
}
