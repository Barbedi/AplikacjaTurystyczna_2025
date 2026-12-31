import db from "../db";
import { AuthUser, Err } from "../Types";
import { assertOwnerOrAdmin, isOwnerOrAdmin } from "../middlewares/verifyUser";

/**
 * Trasę widzi każdy, jeśli jest publiczna. Prywatną widzi autor i admin,
 * a udostępnioną w społeczności - każdy zalogowany.
 */
export async function assertCanViewTrail(
  trailId: number,
  user: AuthUser | undefined,
) {
  const result = await db.query(
    `SELECT t.created_by, t.is_public,
            EXISTS (SELECT 1 FROM shared_trails s WHERE s.trail_id = t.id) AS is_shared
     FROM trails t WHERE t.id = $1`,
    [trailId],
  );
  const trail = result.rows[0];
  const visible =
    trail &&
    (trail.is_public ||
      (user && trail.is_shared) ||
      isOwnerOrAdmin(user, trail.created_by));

  // 404 zamiast 403, żeby nie zdradzać, że prywatna trasa istnieje.
  if (!visible) throw new Err("Trasa nie znaleziona", 404);
  return trail as { created_by: number | null; is_public: boolean };
}

export async function assertCanEditTrail(trailId: number, user: AuthUser) {
  const trail = await assertCanViewTrail(trailId, user);
  assertOwnerOrAdmin(user, trail.created_by);
}

/** Właściciel rekordu lub admin; 404, gdy rekordu nie ma. */
export async function assertOwnsRecord(
  table: "reviews" | "shared_trails" | "shared_trail_comments" | "routes",
  id: number,
  user: AuthUser,
) {
  const result = await db.query(`SELECT user_id FROM ${table} WHERE id = $1`, [
    id,
  ]);
  if (result.rows.length === 0) throw new Err("Not found", 404);
  assertOwnerOrAdmin(user, result.rows[0].user_id);
}

/** Nazwy zdjęć są publiczne, więc nie można przypisać sobie cudzego. */
export async function assertPhotoNotTaken(filename: string, userId: number) {
  const result = await db.query(
    "SELECT 1 FROM user_peaks WHERE photo_url = $1 AND user_id <> $2 LIMIT 1",
    [filename, userId],
  );
  if (result.rows.length > 0) {
    throw new Err("This photo belongs to another user", 403);
  }
}
