import db from "../db";
import { Err, CommunityTrails } from "../Types";

async function createCommunityTrail(
  userId: number,
  trailId: number | null | undefined,
  description: string | null | undefined,
) {
  const query = `
    INSERT INTO shared_trails (user_id, trail_id, description, created_at)
    VALUES ($1, $2, $3, NOW())
    ON CONFLICT (user_id, trail_id) DO NOTHING
    RETURNING *
  `;

  const result = await db.query(query, [userId, trailId ?? null, description]);

  if (result.rowCount === 0) {
    throw new Err("Trail is already shared", 409);
  }

  return result.rows[0] as CommunityTrails;
}

/** Wątek z autorem i licznikami; $1 to zalogowany użytkownik. */
const THREAD_QUERY = `
  SELECT st.id AS shared_id,
         st.description AS shared_description,
         st.created_at,
         t.id AS trail_id,
         t.name AS trail_name,
         t.description AS trail_description,
         u.id AS user_id,
         u.name AS user_name,
         u.profile_image AS user_profile_image,
         (SELECT COUNT(*)::int FROM shared_trail_likes l
           WHERE l.shared_trail_id = st.id) AS like_count,
         (SELECT COUNT(*)::int FROM shared_trail_comments c
           WHERE c.shared_trail_id = st.id) AS comment_count,
         EXISTS (SELECT 1 FROM shared_trail_likes l
           WHERE l.shared_trail_id = st.id AND l.user_id = $1) AS liked_by_user
  FROM shared_trails st
  LEFT JOIN trails t ON st.trail_id = t.id
  JOIN users u ON st.user_id = u.id
`;

async function getCommunityTrailsBySharedId(sharedId: number, userId: number) {
  const result = await db.query(`${THREAD_QUERY} WHERE st.id = $2`, [
    userId,
    sharedId,
  ]);
  if (result.rowCount === 0) {
    throw new Err("Community trail not found", 404);
  }
  return result.rows[0] as CommunityTrails;
}

async function getCommunityTrails(userId: number) {
  const result = await db.query(
    `${THREAD_QUERY} ORDER BY st.created_at DESC, st.id DESC`,
    [userId],
  );
  return result.rows as CommunityTrails[];
}

async function deleteCommunityTrail(sharedId: number) {
  const query = `
    DELETE FROM shared_trails
    WHERE id = $1
    RETURNING *
  `;

  const result = await db.query(query, [sharedId]);

  if (result.rowCount === 0) {
    throw new Err("Failed to delete community trail", 500);
  }

  return result.rows[0] as CommunityTrails;
}

export default {
  createCommunityTrail,
  getCommunityTrails,
  getCommunityTrailsBySharedId,
  deleteCommunityTrail,
};
