import { randomInt } from "crypto";
import { z } from "zod";
import db from "../db";
import { Err } from "../Types";
import type { groupRouteSchema } from "../validation";

// Bez znaków, które łatwo pomylić przy przepisywaniu: 0/O, 1/I/L.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

const newCode = () =>
  Array.from(
    { length: 8 },
    () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)],
  ).join("");

const USER_JSON = `json_build_object(
  'id', u.id, 'name', u.name, 'profile_image', u.profile_image
)`;

/** 404 zamiast 403, żeby nie zdradzać, że grupa istnieje. */
async function assertMember(groupId: number, userId: number) {
  const { rows } = await db.query(
    `SELECT g.owner_id FROM hiking_groups g
     JOIN hiking_group_members m ON m.group_id = g.id
     WHERE g.id = $1 AND m.user_id = $2`,
    [groupId, userId],
  );
  if (rows.length === 0) throw new Err("Nie znaleziono grupy", 404);
  return rows[0] as { owner_id: number };
}

async function assertOwner(groupId: number, userId: number) {
  const { owner_id } = await assertMember(groupId, userId);
  if (owner_id !== userId) throw new Err("Forbidden", 403);
}

async function list(userId: number) {
  const { rows } = await db.query(
    `SELECT g.id, g.name, g.owner_id,
            (SELECT COUNT(*)::int FROM hiking_group_members
              WHERE group_id = g.id) AS member_count,
            (SELECT COUNT(*)::int FROM hiking_group_messages msg
              WHERE msg.group_id = g.id
                AND msg.id > m.last_read_message_id
                AND msg.user_id <> $1) AS unread
     FROM hiking_group_members m
     JOIN hiking_groups g ON g.id = m.group_id
     WHERE m.user_id = $1
     ORDER BY COALESCE(
       (SELECT MAX(created_at) FROM hiking_group_messages WHERE group_id = g.id),
       g.created_at
     ) DESC`,
    [userId],
  );
  return rows;
}

async function create(userId: number, name: string) {
  const { rows } = await db.query(
    `WITH created AS (
       INSERT INTO hiking_groups (name, code, owner_id)
       VALUES ($1, $2, $3) RETURNING id, owner_id
     )
     INSERT INTO hiking_group_members (group_id, user_id)
     SELECT id, owner_id FROM created RETURNING group_id AS id`,
    [name, newCode(), userId],
  );
  return rows[0] as { id: number };
}

/** Ponowne użycie kodu po prostu otwiera grupę. */
async function join(userId: number, code: string) {
  const { rows } = await db.query(
    "SELECT id FROM hiking_groups WHERE code = $1",
    [code],
  );
  if (rows.length === 0) throw new Err("Nie ma grupy z takim kodem", 404);
  await db.query(
    `INSERT INTO hiking_group_members (group_id, user_id, last_read_message_id)
     SELECT $1, $2, COALESCE(MAX(id), 0)
     FROM hiking_group_messages WHERE group_id = $1
     ON CONFLICT DO NOTHING`,
    [rows[0].id, userId],
  );
  return { id: rows[0].id as number };
}

/** Cała grupa naraz, bo ekran i tak odświeża wszystko co kilka sekund. */
async function get(groupId: number, userId: number, messageLimit: number) {
  await assertMember(groupId, userId);
  const [group, members, messages, tasks] = await Promise.all([
    db.query(
      `SELECT g.id, g.name, g.code, g.owner_id, g.route_points, g.route_type,
              g.route_version, g.route_updated_at, u.name AS route_updated_by,
              (SELECT COUNT(*)::int FROM hiking_group_messages
                WHERE group_id = g.id) AS message_count
       FROM hiking_groups g
       LEFT JOIN users u ON u.id = g.route_updated_by
       WHERE g.id = $1`,
      [groupId],
    ),
    db.query(
      `SELECT u.id, u.name, u.profile_image
       FROM hiking_group_members m JOIN users u ON u.id = m.user_id
       WHERE m.group_id = $1 ORDER BY m.joined_at, u.id`,
      [groupId],
    ),
    db.query(
      `SELECT msg.id, msg.content, msg.created_at, ${USER_JSON} AS "user"
       FROM hiking_group_messages msg JOIN users u ON u.id = msg.user_id
       WHERE msg.group_id = $1 ORDER BY msg.id DESC LIMIT $2`,
      [groupId, messageLimit],
    ),
    db.query(
      `SELECT id, content, done FROM hiking_group_tasks
       WHERE group_id = $1 ORDER BY id`,
      [groupId],
    ),
  ]);
  if (!group.rows[0]) throw new Err("Nie znaleziono grupy", 404);
  return {
    ...group.rows[0],
    members: members.rows,
    messages: messages.rows.reverse(),
    tasks: tasks.rows,
  };
}

async function remove(groupId: number, userId: number) {
  await assertOwner(groupId, userId);
  await db.query("DELETE FROM hiking_groups WHERE id = $1", [groupId]);
}

/** Wyjście z grupy albo usunięcie kogoś przez osobę, która ją założyła. */
async function removeMember(groupId: number, userId: number, memberId: number) {
  const { owner_id } = await assertMember(groupId, userId);
  if (memberId === owner_id) {
    throw new Err("Osoba, która założyła grupę, może ją tylko usunąć", 400);
  }
  if (memberId !== userId) {
    await assertOwner(groupId, userId);
    // Usunięta osoba zna stary kod.
    await db.query("UPDATE hiking_groups SET code = $2 WHERE id = $1", [
      groupId,
      newCode(),
    ]);
  }
  await db.query(
    "DELETE FROM hiking_group_members WHERE group_id = $1 AND user_id = $2",
    [groupId, memberId],
  );
}

async function saveRoute(
  groupId: number,
  userId: number,
  { points, route_type, version }: z.infer<typeof groupRouteSchema>,
) {
  await assertMember(groupId, userId);
  const { rowCount } = await db.query(
    `UPDATE hiking_groups
     SET route_points = $2, route_type = $3, route_version = route_version + 1,
         route_updated_by = $4, route_updated_at = now()
     WHERE id = $1 AND route_version = $5`,
    [groupId, JSON.stringify(points), route_type, userId, version],
  );
  if (rowCount === 0) throw new Err("Ktoś zmienił trasę w międzyczasie", 409);
}

async function addMessage(groupId: number, userId: number, content: string) {
  await assertMember(groupId, userId);
  const { rows } = await db.query(
    `INSERT INTO hiking_group_messages (group_id, user_id, content)
     VALUES ($1, $2, $3) RETURNING id`,
    [groupId, userId, content],
  );
  return rows[0] as { id: number };
}

async function removeMessage(groupId: number, userId: number, id: number) {
  await assertMember(groupId, userId);
  const { rowCount } = await db.query(
    `DELETE FROM hiking_group_messages
     WHERE id = $1 AND group_id = $2 AND user_id = $3`,
    [id, groupId, userId],
  );
  if (rowCount === 0) throw new Err("Nie znaleziono wiadomości", 404);
}

async function markRead(groupId: number, userId: number, messageId: number) {
  await db.query(
    `UPDATE hiking_group_members
     SET last_read_message_id = GREATEST(last_read_message_id, $3)
     WHERE group_id = $1 AND user_id = $2`,
    [groupId, userId, messageId],
  );
}

async function addTask(groupId: number, userId: number, content: string) {
  await assertMember(groupId, userId);
  const { rows } = await db.query(
    `INSERT INTO hiking_group_tasks (group_id, content)
     VALUES ($1, $2) RETURNING id, content, done`,
    [groupId, content],
  );
  return rows[0];
}

async function setTaskDone(
  groupId: number,
  userId: number,
  id: number,
  done: boolean,
) {
  await assertMember(groupId, userId);
  const { rowCount } = await db.query(
    "UPDATE hiking_group_tasks SET done = $3 WHERE id = $1 AND group_id = $2",
    [id, groupId, done],
  );
  if (rowCount === 0) throw new Err("Nie znaleziono punktu planu", 404);
}

async function removeTask(groupId: number, userId: number, id: number) {
  await assertMember(groupId, userId);
  await db.query(
    "DELETE FROM hiking_group_tasks WHERE id = $1 AND group_id = $2",
    [id, groupId],
  );
}

export default {
  list,
  create,
  join,
  get,
  remove,
  removeMember,
  saveRoute,
  addMessage,
  removeMessage,
  markRead,
  addTask,
  setTaskDone,
  removeTask,
};
