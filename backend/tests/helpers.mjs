import { createRequire } from "node:module";

if (!process.env.DB_NAME?.endsWith("_test")) {
  throw new Error("Testy zmieniają dane: DB_NAME musi kończyć się na _test");
}

const require = createRequire(import.meta.url);
const app = require("../dist/server.js").default;
const db = require("../dist/db.js").default;

export { db };

export async function startServer() {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://localhost:${server.address().port}`;

  /** Zwraca status, treść i nagłówki odpowiedzi. */
  async function request(method, path, { body, user, headers = {} } = {}) {
    const response = await fetch(base + path, {
      method,
      headers: {
        "content-type": "application/json",
        ...(user && { authorization: `Bearer ${user.token}` }),
        ...headers,
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
    const text = await response.text();
    return {
      status: response.status,
      body: text ? JSON.parse(text) : undefined,
      cookies: response.headers.getSetCookie?.() ?? [],
    };
  }

  let counter = 0;
  async function createUser(role = "client") {
    const email = `user${++counter}.${Date.now()}@example.com`;
    const password = "Haslo-testowe-1";
    await request("POST", "/register", { body: { email, password, name: "Test" } });
    await db.query("UPDATE users SET role = $1 WHERE email = $2", [role, email]);
    const { body } = await request("POST", "/login", { body: { email, password } });
    return { ...body.user, password, token: body.token, refreshToken: body.refreshToken };
  }

  async function stop() {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    await db.end();
  }

  return { request, createUser, stop };
}

export const trailBody = (changes = {}) => ({
  name: "Trasa testowa",
  length_km: 5.5,
  elevation_gain: 300.4,
  duration_minutes: 90,
  region: "Tatry",
  route_type: "one-way",
  geometry: {
    type: "LineString",
    coordinates: [
      [19.98, 49.26, 1000],
      [19.99, 49.27, 1100],
    ],
  },
  points: [
    { coordinates: [49.26, 19.98], name: "Start" },
    { coordinates: [49.27, 19.99] },
  ],
  ...changes,
});
