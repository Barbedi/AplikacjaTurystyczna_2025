import { Pool } from "pg";

const pool = new Pool({
  host: process.env["DB_HOST"] || "localhost",
  port: parseInt(process.env["DB_PORT"] || "5432", 10),
  user: process.env["DB_USER"],
  password: process.env["DB_PASS"],
  database: process.env["DB_NAME"],
});

export default {
  query: (text: string, params?: any[]) => pool.query(text, params),
  connect: () => pool.connect(),
};
