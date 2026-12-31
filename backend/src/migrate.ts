import fs from "fs";
import path from "path";
import { PoolClient } from "pg";
import db from "./db";

const MIGRATIONS_DIR = path.join(__dirname, "../migrations");
const BASELINE = "001_initial_schema.sql";
const LOCK_ID = 20261231;
const CONNECT_ATTEMPTS = 30;

/** Baza może wstawać dłużej niż backend. */
async function connect(): Promise<PoolClient> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await db.connect();
    } catch (error) {
      if (attempt === CONNECT_ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

/**
 * Wykonuje po kolei nowe pliki z folderu migrations. Każdy działa w osobnej
 * transakcji, więc błąd nie zostawia bazy zmienionej w połowie.
 */
export async function runMigrations() {
  const client = await connect();
  try {
    await client.query("SELECT pg_advisory_lock($1)", [LOCK_ID]);
    await client.query(`CREATE TABLE IF NOT EXISTS public.schema_migrations (
      name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);

    // Baza sprzed wprowadzenia migracji ma już schemat początkowy.
    await client.query(
      `INSERT INTO public.schema_migrations (name)
       SELECT $1 WHERE to_regclass('public.users') IS NOT NULL
       ON CONFLICT DO NOTHING`,
      [BASELINE],
    );

    const { rows } = await client.query(
      "SELECT name FROM public.schema_migrations",
    );
    const applied = new Set(rows.map((row) => row.name));
    const pending = fs
      .readdirSync(MIGRATIONS_DIR)
      .filter((file) => file.endsWith(".sql") && !applied.has(file))
      .sort();

    for (const file of pending) {
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
      try {
        await client.query("BEGIN");
        await client.query(sql);
        await client.query(
          "INSERT INTO public.schema_migrations (name) VALUES ($1)",
          [file],
        );
        await client.query("COMMIT");
        console.log(`Migracja wykonana: ${file}`);
      } catch (error) {
        await client.query("ROLLBACK");
        console.error(`Migracja nieudana, baza bez zmian: ${file}`);
        throw error;
      }
    }
  } finally {
    // Zamknięcie połączenia zwalnia też blokadę.
    client.release(true);
  }
}
