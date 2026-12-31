import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import path from "path";
import db from "./db";
import { runMigrations } from "./migrate";

const SEED_FILE = path.join(__dirname, "../seeds/reference_data.sql");

/** Wypełnia nową bazę danymi startowymi. Bazy z danymi nie rusza. */
async function seed() {
  await runMigrations();

  const { rows } = await db.query(
    `SELECT EXISTS (SELECT 1 FROM peaks) OR EXISTS (SELECT 1 FROM trails)
         OR EXISTS (SELECT 1 FROM shelters) AS has_data`,
  );
  if (rows[0].has_data) {
    console.log("Baza ma już dane - nic nie zmieniono.");
    return;
  }

  // Kilka poleceń w jednym zapytaniu to jedna transakcja.
  await db.query(fs.readFileSync(SEED_FILE, "utf8"));
  console.log("Dodano dane startowe.");
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Nie udało się dodać danych startowych:", error);
    process.exit(1);
  });
