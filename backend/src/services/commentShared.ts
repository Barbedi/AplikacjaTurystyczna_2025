import { z } from "zod";
import type { commentSchema } from "../validation";
import db from "../db";
import { Err, CommentShared } from "../Types";

/** Komentarz z autorem i polubieniami; $1 to zalogowany użytkownik. */
const COMMENT_QUERY = `
  SELECT c.id,
         c.shared_trail_id,
         c.user_id,
         c.content,
         c.parent_id,
         c.created_at,
         json_build_object(
           'id', u.id,
           'name', u.name,
           'profile_image', u.profile_image
         ) AS "user",
         (SELECT COUNT(*)::int FROM shared_trail_comment_likes l
           WHERE l.comment_id = c.id) AS like_count,
         EXISTS (SELECT 1 FROM shared_trail_comment_likes l
           WHERE l.comment_id = c.id AND l.user_id = $1) AS liked_by_user
  FROM shared_trail_comments c
  JOIN users u ON c.user_id = u.id
`;

async function getCommentsBySharedTrailId(
  sharedTrailId: number,
  userId: number,
) {
  const result = await db.query(
    `${COMMENT_QUERY} WHERE c.shared_trail_id = $2
     ORDER BY c.created_at DESC, c.id DESC`,
    [userId, sharedTrailId],
  );
  return result.rows as CommentShared[];
}

/**
 * Odpowiedzi mają jeden poziom: odpowiedź na odpowiedź trafia pod ten sam
 * główny komentarz, więc usunięcie jednej nie kasuje pozostałych.
 */
async function getRootCommentId(parentId: number, sharedTrailId: number) {
  const result = await db.query(
    `SELECT COALESCE(parent_id, id) AS root_id FROM shared_trail_comments
     WHERE id = $1 AND shared_trail_id = $2`,
    [parentId, sharedTrailId],
  );
  if (result.rows.length === 0) throw new Err("Comment not found", 404);
  return result.rows[0].root_id as number;
}

async function addComment(
  comment: z.infer<typeof commentSchema> & { user_id: number },
) {
  const parentId = comment.parent_id
    ? await getRootCommentId(comment.parent_id, comment.shared_trail_id)
    : null;

  const inserted = await db.query(
    `INSERT INTO shared_trail_comments
       (shared_trail_id, user_id, content, parent_id, created_at)
     VALUES ($1, $2, $3, $4, NOW())
     RETURNING id`,
    [comment.shared_trail_id, comment.user_id, comment.content, parentId],
  );
  const result = await db.query(`${COMMENT_QUERY} WHERE c.id = $2`, [
    comment.user_id,
    inserted.rows[0].id,
  ]);
  return result.rows[0] as CommentShared;
}

async function deleteComment(commentId: number) {
  const query = `
    DELETE FROM shared_trail_comments
    WHERE id = $1
    RETURNING *;
  `;
  const result = await db.query(query, [commentId]);
  if (result.rowCount === 0) {
    throw new Err("Comment not found or already deleted", 404);
  }
  return result.rows[0] as CommentShared;
}

/** Powtórzone polubienie lub cofnięcie niczego nie zmienia. */
async function likeComment(userId: number, commentId: number) {
  await db.query(
    `INSERT INTO shared_trail_comment_likes (user_id, comment_id)
     VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [userId, commentId],
  );
}

async function unlikeComment(userId: number, commentId: number) {
  await db.query(
    `DELETE FROM shared_trail_comment_likes
     WHERE user_id = $1 AND comment_id = $2`,
    [userId, commentId],
  );
}

export default {
  getCommentsBySharedTrailId,
  addComment,
  deleteComment,
  likeComment,
  unlikeComment,
};
