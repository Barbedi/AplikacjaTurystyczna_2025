import db from "../db";
import { Err } from "../Types";

/** Autor zgłasza trasę; widoczna stanie się dopiero po decyzji admina. */
async function submit(trailId: number) {
  const result = await db.query(
    `UPDATE trails SET submitted_at = now(), rejection_reason = NULL
     WHERE id = $1 AND NOT is_public AND submitted_at IS NULL
     RETURNING id`,
    [trailId],
  );
  if (result.rowCount === 0) {
    throw new Err("Trasa jest już publiczna albo czeka na decyzję", 409);
  }
}

/** Cofa zgłoszenie albo ukrywa opublikowaną trasę. */
async function withdraw(trailId: number) {
  await db.query(
    `UPDATE trails
     SET is_public = false, submitted_at = NULL, rejection_reason = NULL
     WHERE id = $1`,
    [trailId],
  );
}

async function decide(trailId: number, rejectionReason: string | null) {
  const result = await db.query(
    `UPDATE trails
     SET is_public = $2::text IS NULL, submitted_at = NULL, rejection_reason = $2
     WHERE id = $1 AND submitted_at IS NOT NULL
     RETURNING id`,
    [trailId, rejectionReason],
  );
  if (result.rowCount === 0) {
    throw new Err("Trasa nie czeka na decyzję", 409);
  }
}

async function getPending() {
  const result = await db.query(
    `SELECT t.id, t.name, t.description, t.region, t.difficulty, t.length_km,
            t.submitted_at, u.name AS author_name
     FROM trails t
     LEFT JOIN users u ON u.id = t.created_by
     WHERE t.submitted_at IS NOT NULL
     ORDER BY t.submitted_at`,
  );
  return result.rows;
}

export default { submit, withdraw, decide, getPending };
