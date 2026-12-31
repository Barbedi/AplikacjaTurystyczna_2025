import { Pool, PoolClient } from "pg";

const pool = new Pool({
  host: process.env["DB_HOST"] || "localhost",
  port: parseInt(process.env["DB_PORT"] || "5432", 10),
  user: process.env["DB_USER"],
  password: process.env["DB_PASS"],
  database: process.env["DB_NAME"],
});

// Bez tego zerwane, bezczynne połączenie zatrzymuje cały serwer.
pool.on("error", (error) => {
  console.error("Utracono połączenie z bazą:", error.message);
});

/** Zapisuje wszystkie zmiany albo żadnej. */
async function transaction<T>(work: (tx: PoolClient) => Promise<T>) {
  const client = await pool.connect();
  let broken = false;
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {
      broken = true;
    });
    throw error;
  } finally {
    client.release(broken);
  }
}

export default {
  query: (text: string, params?: any[]) => pool.query(text, params),
  connect: () => pool.connect(),
  end: () => pool.end(),
  transaction,
};
