import db from "../db";

const LIMIT = 20;

/**
 * Co inni zrobili w wątkach i komentarzach użytkownika $1. Odpowiedzi mają
 * jeden poziom, więc odpowiedź na odpowiedź poznajemy po „@imię” na początku,
 * o ile ten użytkownik pisał w tej rozmowie.
 */
const NOTIFICATIONS_QUERY = `
  WITH me AS (
    SELECT id, name, notifications_seen_at FROM users WHERE id = $1
  ),
  events AS (
    SELECT CASE WHEN root.user_id = me.id OR mention.found
                THEN 'reply' ELSE 'comment' END AS type,
           c.user_id AS actor_id,
           c.shared_trail_id AS thread_id,
           c.id AS comment_id,
           c.content AS text,
           c.created_at::timestamptz AS created_at
    FROM me
    CROSS JOIN shared_trail_comments c
    JOIN shared_trails s ON s.id = c.shared_trail_id
    LEFT JOIN shared_trail_comments root ON root.id = c.parent_id
    CROSS JOIN LATERAL (
      SELECT c.parent_id IS NOT NULL
         AND starts_with(c.content, '@' || me.name || ' ')
         AND EXISTS (SELECT 1 FROM shared_trail_comments mine
                     WHERE mine.parent_id = c.parent_id
                       AND mine.user_id = me.id) AS found
    ) mention
    WHERE s.user_id = me.id OR root.user_id = me.id OR mention.found

    UNION ALL
    SELECT 'thread_like', l.user_id, s.id, NULL,
           public.shared_trail_title(s.id), l.created_at::timestamptz
    FROM shared_trail_likes l
    JOIN shared_trails s ON s.id = l.shared_trail_id
    WHERE s.user_id = $1

    UNION ALL
    SELECT 'comment_like', l.user_id, c.shared_trail_id, c.id,
           c.content, l.created_at
    FROM shared_trail_comment_likes l
    JOIN shared_trail_comments c ON c.id = l.comment_id
    WHERE c.user_id = $1
  )
  SELECT e.type,
         e.thread_id,
         e.comment_id,
         left(e.text, 140) AS text,
         e.created_at,
         e.created_at > me.notifications_seen_at AS unread,
         json_build_object(
           'id', u.id,
           'name', u.name,
           'profile_image', u.profile_image
         ) AS "user",
         COUNT(*) FILTER (WHERE e.created_at > me.notifications_seen_at)
           OVER ()::int AS unread_count
  FROM events e
  CROSS JOIN me
  JOIN users u ON u.id = e.actor_id
  WHERE e.actor_id <> $1
  ORDER BY e.created_at DESC
  LIMIT ${LIMIT}
`;

/** Najnowsze powiadomienia i liczba wszystkich nieobejrzanych. */
async function getNotifications(userId: number) {
  const { rows } = await db.query(NOTIFICATIONS_QUERY, [userId]);
  return {
    data: rows.map(({ unread_count: _, ...notification }) => notification),
    unread: (rows[0]?.unread_count ?? 0) as number,
  };
}

async function markSeen(userId: number) {
  await db.query(
    "UPDATE users SET notifications_seen_at = NOW() WHERE id = $1",
    [userId],
  );
}

export default { getNotifications, markSeen };
