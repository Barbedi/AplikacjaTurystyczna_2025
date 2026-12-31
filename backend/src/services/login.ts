import db from "../db";
import bcrypt from "bcryptjs";
import { Err } from "../Types";
import { QueryResult } from "pg";

const DUMMY_HASH = bcrypt.hashSync("nieistniejące konto", 10);

async function fetchClient(email: string, userInputPassword: string) {
  if (!email || !userInputPassword) {
    const error = new Err(
      "Invalid arguments: email and userInputPassword are required",
    );
    error.statusCode = 400;
    throw error;
  }
  const result: QueryResult = await db.query(
    'SELECT id, role, password FROM "users" WHERE email = $1',
    [email],
  );
  const user = result.rows[0];

  // Ta sama odpowiedź i podobny czas dla złego hasła i nieistniejącego konta.
  const matches = await bcrypt.compare(
    String(userInputPassword),
    user?.password ?? DUMMY_HASH,
  );
  if (!user || !matches) {
    throw new Err("Invalid email or password", 401);
  }

  return {
    response: { statusCode: 200 },
    id: user.id,
    email,
    userRole: user.role,
  };
}

export default {
  fetchClient,
};
