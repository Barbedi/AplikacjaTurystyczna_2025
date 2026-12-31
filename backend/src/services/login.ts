import db from "../db";
import bcrypt from "bcryptjs";
import { Err } from "../Types";
import { QueryResult } from "pg";

const DUMMY_HASH = bcrypt.hashSync("nieistniejące konto", 10);

async function fetchClient(email: string, userInputPassword: string) {
  const result: QueryResult = await db.query(
    `SELECT id, email, role, password FROM users
     WHERE lower(email) = lower($1)
     ORDER BY (email = $1) DESC LIMIT 1`,
    [email],
  );
  const user = result.rows[0];

  // Ta sama odpowiedź i podobny czas dla złego hasła i nieistniejącego konta.
  const matches = await bcrypt.compare(
    userInputPassword,
    user?.password ?? DUMMY_HASH,
  );
  if (!user || !matches) {
    throw new Err("Invalid email or password", 401);
  }

  return {
    response: { statusCode: 200 },
    id: user.id,
    email: user.email as string,
    userRole: user.role,
  };
}

export default {
  fetchClient,
};
