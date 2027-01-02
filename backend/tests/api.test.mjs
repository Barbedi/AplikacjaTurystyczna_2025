import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { db, startServer, trailBody } from "./helpers.mjs";

let api, owner, other, admin;

before(async () => {
  api = await startServer();
  owner = await api.createUser();
  other = await api.createUser();
  admin = await api.createUser("admin");
});
after(() => api.stop());

async function expectStatus(status, method, path, options) {
  const response = await api.request(method, path, options);
  assert.equal(
    response.status,
    status,
    `${method} ${path}: ${JSON.stringify(response.body)}`,
  );
  return response.body;
}

async function createTrail(user = owner, changes) {
  const { data } = await expectStatus(201, "POST", "/trails", {
    user,
    body: trailBody(changes),
  });
  return data;
}

async function publish(trail) {
  await expectStatus(200, "POST", `/trails/${trail.id}/publication`, { user: owner });
  await expectStatus(200, "PATCH", `/trails/${trail.id}/publication`, {
    user: admin,
    body: { decision: "approve" },
  });
}

describe("dostęp", () => {
  test("gość przegląda publiczne dane", async () => {
    for (const path of ["/trails", "/trails/random", "/peaks", "/shelters", "/features-list", "/peaks/crown-poland"]) {
      await expectStatus(200, "GET", path);
    }
  });

  test("gość niczego nie zmienia i nie widzi cudzych danych", async () => {
    for (const [method, path] of [
      ["POST", "/trails"], ["PATCH", "/trails/23"], ["DELETE", "/trails/23"],
      ["PATCH", "/trails/23/photos"], ["POST", "/trails/23/publication"], ["GET", "/trails/pending"],
      ["POST", "/peaks"], ["PATCH", "/peaks/1"], ["POST", "/reviews"], ["DELETE", "/reviews/1"],
      ["POST", "/tracking"], ["GET", "/gps/1"], ["GET", "/users"], ["GET", `/statistics/${owner.id}`],
      ["POST", "/features-list/23/update"], ["POST", "/community-trails"], ["POST", "/comment-shared"],
      ["GET", "/notifications"], ["POST", "/notifications/seen"],
      ["GET", "/groups"], ["POST", "/groups/join"],
    ]) {
      await expectStatus(401, method, path);
    }
  });

  test("prywatną trasę widzi i zmienia tylko autor i admin", async () => {
    const trail = await createTrail(owner, { created_by: other.id });
    assert.equal(trail.created_by, owner.id);
    const path = `/trails/${trail.id}`;
    await expectStatus(404, "GET", path);
    await expectStatus(404, "GET", path, { user: other });
    await expectStatus(404, "DELETE", path, { user: other });
    await expectStatus(200, "GET", path, { user: owner });
    await expectStatus(200, "GET", path, { user: admin });
    await expectStatus(204, "DELETE", path, { user: owner });
    await expectStatus(404, "GET", path, { user: owner });
  });

  test("dane innego użytkownika są ukryte", async () => {
    for (const path of ["/statistics/", "/user-activities/", "/reviews/", "/gps/user/", "/peaks/users/"]) {
      await expectStatus(403, "GET", path + owner.id, { user: other });
    }
    const filter = encodeURIComponent(JSON.stringify([{ by: "id", value: String(owner.id) }]));
    const { data } = await expectStatus(200, "GET", `/users?filter=${filter}`, { user: other });
    assert.deepEqual(Object.keys(data[0]).sort(), ["id", "name", "profile_image"]);
    await expectStatus(403, "PATCH", `/users/${owner.id}`, {
      user: other,
      body: { name: "X", email: "x@example.com" },
    });
  });
});

describe("konto i sesja", () => {
  test("rejestracja sprawdza dane", async () => {
    const valid = { email: "nowy@example.com", password: "Haslo-testowe-1", name: "Nowy" };
    for (const change of [{ email: "zły" }, { password: "krotkie" }, { name: "  " }, { password: 12345678 }]) {
      await expectStatus(400, "POST", "/register", { body: { ...valid, ...change } });
    }
    await expectStatus(400, "POST", "/register");
    await expectStatus(201, "POST", "/register", { body: { ...valid, role: "admin" } });
    await expectStatus(409, "POST", "/register", { body: { ...valid, email: "NOWY@example.com" } });
    const { user } = await expectStatus(200, "POST", "/login", {
      body: { email: "Nowy@Example.com", password: valid.password },
    });
    assert.equal(user.email, valid.email);
    assert.equal(user.role, "client");
  });

  test("nie da się zająć cudzego e-maila", async () => {
    await expectStatus(409, "PATCH", `/users/${other.id}`, {
      user: other,
      body: { name: "Test", email: owner.email },
    });
  });

  test("odnawia sesję mobilną i webową", async () => {
    const mobile = await expectStatus(200, "POST", "/refresh", {
      body: { refreshToken: owner.refreshToken },
    });
    assert.ok(mobile.token);
    const web = await api.request("GET", "/authenticate", {
      headers: { cookie: `refreshJwt=${owner.refreshToken}` },
    });
    assert.equal(web.status, 200);
    assert.ok(web.cookies.some((cookie) => cookie.startsWith("jwt=")));
    await expectStatus(403, "POST", "/refresh", { body: { refreshToken: "zły" } });
  });

  test("blokuje zgadywanie hasła", async () => {
    const body = { email: "atak@example.com", password: "zle-haslo" };
    for (let i = 0; i < 10; i++) await expectStatus(401, "POST", "/login", { body });
    await expectStatus(429, "POST", "/login", { body });
  });
});

describe("trasy", () => {
  test("zapisuje trasę z punktami i zaokrągla liczby", async () => {
    const trail = await createTrail();
    const saved = await expectStatus(200, "GET", `/trails/${trail.id}`, { user: owner });
    assert.equal(saved.elevation_gain, 300);
    assert.deepEqual(saved.points.map(({ lat, name }) => [lat, name]), [[49.26, "Start"], [49.27, null]]);
  });

  test("przyjmuje bardzo długą trasę", async () => {
    const coordinates = Array.from({ length: 8000 }, (_, i) => [
      19.9 + i * 1e-5, 49.2 + i * 1e-5, 1000.123456 + i,
    ]);
    await createTrail(owner, { geometry: { type: "LineString", coordinates } });
  });

  test("odrzuca złe dane z czytelnym komunikatem", async () => {
    for (const change of [
      { name: "" }, { length_km: -1 }, { length_km: "abc" }, { route_type: "inny" },
      { geometry: null }, { geometry: { type: "Point", coordinates: [1, 2] } },
      { geometry: { type: "LineString", coordinates: [[19, 49, 1]] } },
      { points: [{ coordinates: [200, 19] }] }, { points: "x" },
    ]) {
      const { message } = await expectStatus(400, "POST", "/trails", {
        user: owner,
        body: trailBody(change),
      });
      assert.ok(message && !message.includes("syntax"));
    }
    await expectStatus(400, "GET", "/trails?page=0");
    await expectStatus(400, "GET", "/trails?limit=abc");
    await expectStatus(400, "GET", "/trails/99999999999", { user: owner });
  });

  test("nieudana edycja niczego nie zmienia", async () => {
    const trail = await createTrail();
    // Błąd dopiero przy zapisie punktów, już po zmianie nazwy.
    await db.query(`CREATE FUNCTION fail_point() RETURNS trigger LANGUAGE plpgsql AS
      $$ BEGIN RAISE EXCEPTION 'awaria'; END $$`);
    await db.query(`CREATE TRIGGER fail_point BEFORE INSERT ON trail_points
      FOR EACH ROW WHEN (NEW.name = 'awaria') EXECUTE FUNCTION fail_point()`);
    try {
      const { message } = await expectStatus(500, "PATCH", `/trails/${trail.id}`, {
        user: owner,
        body: { name: "Zmieniona", points: [{ coordinates: [49, 20], name: "awaria" }] },
      });
      assert.equal(message, "Internal Server Error");
    } finally {
      await db.query("DROP TRIGGER fail_point ON trail_points");
      await db.query("DROP FUNCTION fail_point()");
    }
    const saved = await expectStatus(200, "GET", `/trails/${trail.id}`, { user: owner });
    assert.equal(saved.name, "Trasa testowa");
    assert.equal(saved.points.length, 2);
  });

  test("nieznana cecha nie kasuje poprzednich", async () => {
    const trail = await createTrail();
    const path = `/features-list/${trail.id}/update`;
    await expectStatus(200, "POST", path, { user: owner, body: { featureIds: [1, 2, 2] } });
    await expectStatus(404, "POST", path, { user: owner, body: { featureIds: [999] } });
    const saved = await expectStatus(200, "GET", `/trails/${trail.id}`, { user: owner });
    assert.deepEqual(saved.features.map(({ id }) => id).sort(), [1, 2]);
  });

  test("limit zdjęć działa także przy równoczesnym zapisie", async () => {
    const trail = await createTrail();
    const results = await Promise.all(
      [1, 2, 3, 4, 5].map((n) =>
        api.request("PATCH", `/trails/${trail.id}/photos`, {
          user: owner,
          body: [{ image_name: `${n}.jpg`, created_at: new Date().toISOString() }],
        }),
      ),
    );
    assert.equal(results.filter(({ status }) => status === 200).length, 3);
    await expectStatus(400, "PATCH", `/trails/${trail.id}/photos`, {
      user: owner,
      body: [{ image_name: "../../etc/passwd" }],
    });
  });
});

describe("publikowanie tras", () => {
  test("trasa staje się publiczna dopiero po decyzji admina", async () => {
    const trail = await createTrail(owner, { is_public: true, public: true });
    const path = `/trails/${trail.id}`;
    await expectStatus(404, "GET", path);
    await expectStatus(404, "POST", `${path}/publication`, { user: other });
    await expectStatus(200, "POST", `${path}/publication`, { user: owner });
    await expectStatus(409, "POST", `${path}/publication`, { user: owner });
    await expectStatus(404, "GET", path);

    await expectStatus(403, "GET", "/trails/pending", { user: owner });
    const { data } = await expectStatus(200, "GET", "/trails/pending", { user: admin });
    assert.ok(data.some(({ id }) => id === trail.id));

    await expectStatus(403, "PATCH", `${path}/publication`, { user: owner, body: { decision: "approve" } });
    await expectStatus(200, "PATCH", `${path}/publication`, { user: admin, body: { decision: "approve" } });
    await expectStatus(200, "GET", path);
    await expectStatus(409, "PATCH", `${path}/publication`, { user: admin, body: { decision: "approve" } });
  });

  test("odrzucona trasa ma powód i można ją zgłosić ponownie", async () => {
    const trail = await createTrail();
    const path = `/trails/${trail.id}`;
    await expectStatus(200, "POST", `${path}/publication`, { user: owner });
    await expectStatus(400, "PATCH", `${path}/publication`, { user: admin, body: { decision: "reject" } });
    await expectStatus(200, "PATCH", `${path}/publication`, {
      user: admin,
      body: { decision: "reject", reason: "Brak opisu" },
    });
    const saved = await expectStatus(200, "GET", path, { user: owner });
    assert.equal(saved.rejection_reason, "Brak opisu");
    assert.equal(saved.is_public, false);
    await expectStatus(200, "POST", `${path}/publication`, { user: owner });
  });

  test("zmiana autora wymaga ponownego zatwierdzenia, zmiana admina nie", async () => {
    const trail = await createTrail();
    const path = `/trails/${trail.id}`;
    await publish(trail);
    await expectStatus(200, "PATCH", path, { user: admin, body: { name: "Poprawiona" } });
    await expectStatus(200, "GET", path);
    await expectStatus(200, "PATCH", path, { user: owner, body: { name: "Podmieniona" } });
    await expectStatus(404, "GET", path);
    const { data } = await expectStatus(200, "GET", "/trails/pending", { user: admin });
    assert.ok(data.some(({ id }) => id === trail.id));
  });

  test("autor może ukryć swoją trasę", async () => {
    const trail = await createTrail();
    await publish(trail);
    await expectStatus(403, "DELETE", `/trails/${trail.id}/publication`, { user: other });
    await expectStatus(204, "DELETE", `/trails/${trail.id}/publication`, { user: owner });
    await expectStatus(404, "GET", `/trails/${trail.id}`);
  });
});

describe("puste listy", () => {
  test("nowy użytkownik dostaje pustą listę zamiast błędu", async () => {
    const user = await api.createUser();
    for (const path of [`/reviews/${user.id}`, `/peaks/users/${user.id}`, "/favourite-trails", `/trails/user/${user.id}`]) {
      const { data } = await expectStatus(200, "GET", path, { user });
      assert.deepEqual(data, []);
    }
    assert.deepEqual(await expectStatus(200, "GET", "/community-trails", { user }), []);
    assert.deepEqual((await expectStatus(200, "GET", "/reviews/trail/23")).data, []);
  });
});

describe("szczyty, opinie i społeczność", () => {
  test("szczyt można zdobyć raz, a klient nie potwierdza go sam", async () => {
    await expectStatus(201, "POST", "/peaks/1/users", { user: owner, body: { photo_url: "" } });
    await expectStatus(409, "POST", "/peaks/1/users", { user: owner, body: {} });
    await expectStatus(404, "POST", "/peaks/99999/users", { user: owner, body: {} });
    await expectStatus(200, "PATCH", `/user-peaks/${owner.id}/1/verification`, {
      user: owner,
      body: { verified: true, distance_from_peak: 1 },
    });
    const { data } = await expectStatus(200, "GET", `/peaks/1/users/${owner.id}`, { user: owner });
    assert.equal(data.verified, false);
  });

  test("opinia ma prawidłową ocenę i autora z tokenu", async () => {
    const body = { trail_id: 23, rating: 5, comment: "Super", user_id: other.id };
    for (const change of [{ rating: 6 }, { rating: 2.5 }, { comment: " " }, { peak_id: 1 }, { trail_id: null }]) {
      await expectStatus(400, "POST", "/reviews", { user: owner, body: { ...body, ...change } });
    }
    const review = await expectStatus(201, "POST", "/reviews", { user: owner, body });
    assert.equal(review.user_id, owner.id);
    await expectStatus(403, "DELETE", `/reviews/${review.id}`, { user: other });
    await expectStatus(200, "DELETE", `/reviews/${review.id}`, { user: owner });
  });

  test("polubienie nie zapisuje się jako komentarz", async () => {
    const trail = await createTrail();
    const shared = await expectStatus(201, "POST", "/community-trails", {
      user: owner,
      body: { trailId: trail.id, description: "Polecam" },
    });
    await expectStatus(201, "POST", `/like-trail/${shared.id}`, { user: other });
    await expectStatus(409, "POST", `/like-trail/${shared.id}`, { user: other });
    const { data } = await expectStatus(200, "GET", `/user-activities/${other.id}`, { user: other });
    assert.deepEqual(data.map(({ action_type }) => action_type), ["like"]);
  });

  test("wątek nie potrzebuje trasy, ale nie może być pusty", async () => {
    const author = await api.createUser();
    for (const body of [{}, { description: "  " }, { trailId: null, description: "" }]) {
      await expectStatus(400, "POST", "/community-trails", { user: author, body });
    }
    const hidden = await createTrail();
    await expectStatus(404, "POST", "/community-trails", { user: author, body: { trailId: hidden.id } });

    for (const description of ["Kto idzie na Rysy?", "Drugi wątek"]) {
      await expectStatus(201, "POST", "/community-trails", { user: author, body: { description } });
    }
    const threads = await expectStatus(200, "GET", "/community-trails", { user: other });
    const [second, first] = threads.filter(({ user_id }) => user_id === author.id);
    assert.equal(second.shared_description, "Drugi wątek");
    assert.equal(first.trail_id, null);

    await expectStatus(201, "POST", `/like-trail/${first.shared_id}`, { user: other });
    await expectStatus(201, "POST", "/comment-shared", {
      user: author,
      body: { shared_trail_id: first.shared_id, content: "Ja!" },
    });
    const path = `/community-trails/${first.shared_id}`;
    const seen = await expectStatus(200, "GET", path, { user: other });
    assert.deepEqual([seen.like_count, seen.comment_count, seen.liked_by_user], [1, 1, true]);
    assert.equal((await expectStatus(200, "GET", path, { user: author })).liked_by_user, false);

    const { data } = await expectStatus(200, "GET", `/user-activities/${author.id}`, { user: author });
    assert.deepEqual(data.map(({ action_type }) => action_type).sort(), ["comment", "post", "post"]);
    const stats = await expectStatus(200, "GET", `/statistics/${author.id}`, { user: author });
    assert.equal(Number(stats.allUserTrailsShared), 0);

    await expectStatus(403, "DELETE", path, { user: other });
    await expectStatus(204, "DELETE", path, { user: author });
    await expectStatus(404, "GET", path, { user: author });
  });

  test("na komentarz można odpowiedzieć i można go polubić", async () => {
    const newThread = (description) =>
      expectStatus(201, "POST", "/community-trails", { user: owner, body: { description } });
    const thread = await newThread("Wątek");
    const elsewhere = await newThread("Inny wątek");
    const comment = (user, content, parent_id, status = 201, shared_trail_id = thread.id) =>
      expectStatus(status, "POST", "/comment-shared", { user, body: { shared_trail_id, content, parent_id } });
    const list = () => expectStatus(200, "GET", `/comment-shared/${thread.id}`, { user: owner });

    const root = await comment(owner, "Komentarz");
    const reply = await comment(other, "Odpowiedź", root.id);
    const nested = await comment(owner, "Odpowiedź na odpowiedź", reply.id);
    assert.deepEqual([root.parent_id, reply.parent_id, nested.parent_id], [null, root.id, root.id]);
    await comment(owner, "Zły wątek", root.id, 404, elsewhere.id);

    const like = `/comment-shared/${reply.id}/like`;
    await expectStatus(401, "POST", like);
    await expectStatus(404, "POST", "/comment-shared/99999/like", { user: owner });
    await expectStatus(204, "POST", like, { user: owner });
    await expectStatus(204, "POST", like, { user: owner });
    const liked = (await list()).find(({ id }) => id === reply.id);
    assert.deepEqual([liked.like_count, liked.liked_by_user, liked.user.id], [1, true, other.id]);
    await expectStatus(204, "DELETE", like, { user: owner });
    assert.equal((await list()).find(({ id }) => id === reply.id).like_count, 0);

    await expectStatus(200, "DELETE", `/comment-shared/${reply.id}`, { user: other });
    assert.deepEqual((await list()).map(({ id }) => id), [nested.id, root.id]);
    await expectStatus(200, "DELETE", `/comment-shared/${root.id}`, { user: owner });
    assert.deepEqual(await list(), []);
  });

  test("powiadomienia mówią o cudzych komentarzach i polubieniach", async () => {
    const [author, guest, third] = [await api.createUser(), await api.createUser(), await api.createUser()];
    const get = (user) => expectStatus(200, "GET", "/notifications", { user });
    const types = async (user) => (await get(user)).data.map(({ type }) => type);
    assert.deepEqual(await get(author), { data: [], unread: 0 });

    const thread = await expectStatus(201, "POST", "/community-trails", { user: author, body: { description: "Wątek" } });
    const comment = (user, content, parent_id) =>
      expectStatus(201, "POST", "/comment-shared", { user, body: { shared_trail_id: thread.id, content, parent_id } });

    const root = await comment(guest, "Komentarz");
    const own = await comment(author, "Odpowiedź autora", root.id);
    await expectStatus(201, "POST", `/like-trail/${thread.id}`, { user: guest });
    await expectStatus(204, "POST", `/comment-shared/${own.id}/like`, { user: guest });

    const { data, unread } = await get(author);
    assert.deepEqual(data.map(({ type }) => type), ["comment_like", "thread_like", "comment"]);
    assert.equal(unread, 3);
    assert.deepEqual([data[2].comment_id, data[2].thread_id, data[2].user.id], [root.id, thread.id, guest.id]);
    assert.deepEqual(await types(guest), ["reply"]);
    assert.deepEqual(await types(third), []);

    await expectStatus(204, "POST", "/notifications/seen", { user: author });
    assert.deepEqual([(await get(author)).unread, (await get(author)).data.length], [0, 3]);
    assert.equal((await get(guest)).unread, 1);

    // Trzecia osoba odpowiada najpierw ogólnie, a potem autorowi po imieniu.
    await comment(third, "Też tam byłem", root.id);
    assert.equal((await get(author)).data[0].type, "comment");
    const mention = await comment(third, "@Test zgadzam się", own.id);
    const [latest] = (await get(author)).data;
    assert.deepEqual([latest.type, latest.comment_id, latest.unread], ["reply", mention.id, true]);

    await expectStatus(200, "DELETE", `/comment-shared/${root.id}`, { user: guest });
    assert.deepEqual(await types(author), ["thread_like"]);
  });
});

describe("grupy", () => {
  const newGroup = (user = owner) => expectStatus(201, "POST", "/groups", { user, body: { name: "Babia Góra" } });
  const get = (id, user = owner) => expectStatus(200, "GET", `/groups/${id}`, { user });
  const join = (code, user = other, status = 200) => expectStatus(status, "POST", "/groups/join", { user, body: { code } });

  test("do grupy wchodzi się tylko z kodem, a usunięcie osoby go zmienia", async () => {
    const { id } = await newGroup();
    const { code } = await get(id);
    for (const [method, path, body] of [
      ["GET", ""], ["DELETE", ""], ["POST", "/messages", { content: "Hej" }], ["POST", "/tasks", { content: "Mapa" }],
      ["PUT", "/route", { points: [], route_type: "loop", version: 0 }], ["DELETE", `/members/${owner.id}`],
    ]) {
      await expectStatus(404, method, `/groups/${id}${path}`, { user: other, body });
    }
    await join("AAAAAAAA", other, 404);
    await join("abc", other, 400);
    await join(`${code.slice(0, 4)}-${code.slice(4)}`.toLowerCase());
    await join(code);
    assert.deepEqual((await get(id, other)).members.map((member) => member.id), [owner.id, other.id]);

    await expectStatus(403, "DELETE", `/groups/${id}`, { user: other });
    await expectStatus(400, "DELETE", `/groups/${id}/members/${owner.id}`, { user: owner });
    await expectStatus(204, "DELETE", `/groups/${id}/members/${other.id}`, { user: owner });
    await expectStatus(404, "GET", `/groups/${id}`, { user: other });
    await join(code, other, 404);

    await join((await get(id)).code);
    await join((await get(id)).code, admin);
    await expectStatus(403, "DELETE", `/groups/${id}/members/${admin.id}`, { user: other });
    await expectStatus(204, "DELETE", `/groups/${id}/members/${other.id}`, { user: other });
    await expectStatus(204, "DELETE", `/groups/${id}`, { user: owner });
    await expectStatus(404, "GET", `/groups/${id}`, { user: owner });
  });

  test("dwie osoby nie nadpiszą sobie trasy", async () => {
    const { id } = await newGroup();
    await join((await get(id)).code);
    const save = (user, version, points, status = 204) =>
      expectStatus(status, "PUT", `/groups/${id}/route`, { user, body: { points, route_type: "loop", version } });
    const points = [{ coordinates: [49.26, 19.98], name: "Start", type: "custom" }, { coordinates: [49.27, 19.99] }];
    await save(other, 0, points);
    await save(owner, 0, [], 409);
    await save(owner, 1, [{ coordinates: [999, 0] }], 400);
    const group = await get(id);
    assert.deepEqual([group.route_points, group.route_type, group.route_version], [points, "loop", 1]);
    await save(owner, 1, []);
  });

  test("rozmowa liczy nieprzeczytane, a plan można odhaczać", async () => {
    const { id } = await newGroup();
    await expectStatus(201, "POST", `/groups/${id}/messages`, { user: owner, body: { content: "Przed dołączeniem" } });
    await join((await get(id)).code);
    const unread = async (user) =>
      (await expectStatus(200, "GET", "/groups", { user })).find((group) => group.id === id).unread;
    assert.equal(await unread(other), 0);

    const message = await expectStatus(201, "POST", `/groups/${id}/messages`, { user: owner, body: { content: "Ruszamy o 6?" } });
    assert.deepEqual([await unread(other), await unread(owner)], [1, 0]);
    await expectStatus(204, "POST", `/groups/${id}/read`, { user: other, body: { message_id: message.id } });
    assert.equal(await unread(other), 0);
    const latest = await expectStatus(200, "GET", `/groups/${id}?messages=1`, { user: other });
    assert.deepEqual([latest.messages.map(({ content }) => content), latest.message_count], [["Ruszamy o 6?"], 2]);
    await expectStatus(404, "DELETE", `/groups/${id}/messages/${message.id}`, { user: other });
    await expectStatus(204, "DELETE", `/groups/${id}/messages/${message.id}`, { user: owner });

    const task = await expectStatus(201, "POST", `/groups/${id}/tasks`, { user: other, body: { content: "Zabrać raki" } });
    await expectStatus(204, "PATCH", `/groups/${id}/tasks/${task.id}`, { user: owner, body: { done: true } });
    assert.deepEqual((await get(id)).tasks, [{ id: task.id, content: "Zabrać raki", done: true }]);
    const { id: elsewhere } = await newGroup();
    await expectStatus(404, "PATCH", `/groups/${elsewhere}/tasks/${task.id}`, { user: owner, body: { done: false } });
    await expectStatus(204, "DELETE", `/groups/${id}/tasks/${task.id}`, { user: owner });
    assert.deepEqual((await get(id)).tasks, []);
  });
});

describe("nagrania GPS", () => {
  test("zapisuje całą paczkę punktów albo nic", async () => {
    const { route_id } = await expectStatus(200, "POST", "/tracking", { user: owner, body: { name: "Spacer" } });
    const point = { lat: 49.2, lon: 20, altitude: null, ts: 1_700_000_000_000 };
    const points = Array.from({ length: 1500 }, (_, i) => ({ ...point, ts: point.ts + i }));
    await expectStatus(400, "POST", `/tracking/${route_id}/points`, {
      user: owner,
      body: { points: [...points, { ...point, lat: 999 }] },
    });
    await expectStatus(403, "POST", `/tracking/${route_id}/points`, { user: other, body: { points } });
    await expectStatus(200, "POST", `/tracking/${route_id}/points`, { user: owner, body: { points } });
    const { rows } = await db.query("SELECT count(*)::int AS n FROM route_points WHERE route_id = $1", [route_id]);
    assert.equal(rows[0].n, 1500);
    const summary = await expectStatus(200, "POST", `/tracking/${route_id}/finish`, { user: owner });
    assert.deepEqual(summary, { distance: 0, elevation_gain: 0, elevation_loss: 0 });
  });
});

describe("wyznaczanie tras", () => {
  const realFetch = globalThis.fetch;
  let requests = 0;
  let failing = false;

  before(() => {
    globalThis.fetch = async (url, options) => {
      if (!String(url).startsWith("https://api.maptiler.com/")) return realFetch(url, options);
      requests++;
      if (failing) return new Response("", { status: 500 });
      const points = String(url).match(/elevation\/(.+)\.json/)[1].split(";");
      return Response.json(points.map((point) => [...point.split(",").map(Number), 1234]));
    };
  });
  after(() => {
    globalThis.fetch = realFetch;
  });

  const kuznice = { lat: 49.2695, lng: 19.9805 };
  const giewont = { lat: 49.251, lng: 19.934 };
  const body = { points: [kuznice, giewont] };

  test("awaria API wysokości daje błąd bez klucza, a nie zepsutą trasę", async () => {
    failing = true;
    const { message } = await expectStatus(502, "POST", "/routing/local", { body });
    assert.ok(!message.includes("key"));
    failing = false;
  });

  test("zwraca trasę i nie pyta drugi raz o te same wysokości", async () => {
    const { features } = await expectStatus(200, "POST", "/routing/local", { body });
    const { geometry, properties } = features[0];
    assert.ok(properties.distance > 4000 && properties.distance < 8000);
    assert.equal(geometry.coordinates.length, properties.nodes);
    assert.equal(geometry.coordinates[0][2], 1234);
    assert.equal(properties.routeType, "one-way");

    requests = 0;
    await expectStatus(200, "POST", "/routing/local", { body: { ...body, routeType: "back-and-forth" } });
    assert.equal(requests, 0);
  });

  test("odrzuca złe punkty", async () => {
    for (const points of [undefined, [kuznice], [kuznice, { lat: "x", lng: 1 }], Array(51).fill(kuznice)]) {
      await expectStatus(400, "POST", "/routing/local", { body: { points } });
    }
  });
});
