// Access-control tests for the unified ecosystem (plans, Tourism, challenges). They need a disposable PostgreSQL database:
//   TEST_DATABASE_URL=postgres://user:pass@localhost:5432/umuco_test npm test
// Without TEST_DATABASE_URL the suite is skipped (never run against production).
import { test, before, after, describe } from "node:test";
import assert from "node:assert/strict";

const DB = process.env.TEST_DATABASE_URL;
const SECRET = "test-secret-test-secret-test-secret-123456";
let signToken;

describe("access control", { skip: !DB && "set TEST_DATABASE_URL to run" }, () => {
  let server; let base; let pool; let users = {};

  before(async () => {
    process.env.DATABASE_URL = DB;
    process.env.JWT_SECRET = SECRET;
    process.env.PORT = process.env.PORT || "0";
    process.env.NODE_ENV = "test";
    process.env.EMAIL_USER = "";
    process.env.EMAIL_PASS = "";
    const { connectDB, default: p } = await import("../config/db.js");
    await connectDB();
    pool = p;
    ({ signToken } = await import("../utils/authTokens.js"));
    const app = (await import("../app.js")).default;
    server = app.listen(0);
    base = `http://127.0.0.1:${server.address().port}`;
    for (const [key, role] of [["free", "user"], ["other", "user"], ["admin", "admin"]]) {
      const email = `${key}-${Date.now()}@test.local`;
      const { rows } = await pool.query(
        `INSERT INTO users (name, email, password, role, is_verified) VALUES ($1,$2,'x',$3,true) RETURNING *`,
        [key, email, role],
      );
      users[key] = { id: rows[0].id, email, token: signToken(rows[0]) };
    }
  });

  after(async () => {
    const ids = Object.values(users).map((u) => u.id);
    if (pool && ids.length) await pool.query(`DELETE FROM users WHERE id = ANY($1)`, [ids]);
    server?.close();
    await pool?.end();
  });

  const call = (path, { user, method = "GET", body } = {}) => fetch(base + path, {
    method,
    headers: {
      ...(user ? { Authorization: `Bearer ${users[user].token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  test("tourism content needs a signed-in user", async () => {
    assert.equal((await call("/api/tourism/scenes/kandt-house")).status, 401);
  });

  test("free users get free scenes but not premium ones", async () => {
    assert.equal((await call("/api/tourism/scenes/kandt-house", { user: "free" })).status, 200);
    const r = await call("/api/tourism/scenes/geological-explorer", { user: "free" });
    assert.equal(r.status, 403);
    assert.equal((await r.json()).code, "PREMIUM_REQUIRED");
  });

  test("premium assets cannot be fetched directly by free users", async () => {
    assert.equal((await call("/api/tourism/assets/geological-explorer/model.glb", { user: "free" })).status, 403);
  });

  test("challenge answers are never sent before submission", async () => {
    const r = await (await call("/api/challenges?scene=kandt-house", { user: "free" })).json();
    assert.ok(r.challenges.length > 0);
    for (const c of r.challenges) assert.equal(c.answer, undefined);
  });

  test("premium challenges are refused for free users", async () => {
    const r = await call("/api/challenges/geo-cassiterite/submit", { user: "free", method: "POST", body: { answer: { index: 0 } } });
    assert.equal(r.status, 403);
  });

  test("XP is awarded once per challenge", async () => {
    const first = await (await call("/api/challenges/kandt-verandah/submit", { user: "free", method: "POST", body: { answer: { index: 0 } } })).json();
    const again = await (await call("/api/challenges/kandt-verandah/submit", { user: "free", method: "POST", body: { answer: { index: 0 } } })).json();
    assert.equal(first.correct, true);
    assert.ok(first.xpAwarded > 0);
    assert.equal(again.xpAwarded, 0);
  });

  test("only admins can manage pricing, rules and subscriptions", async () => {
    assert.equal((await call("/api/admin/ecosystem/plans", { user: "free" })).status, 403);
    assert.equal((await call("/api/admin/ecosystem/plans/premium", { user: "free", method: "PUT", body: { price: 1 } })).status, 403);
    assert.equal((await call("/api/admin/ecosystem/subscriptions", { user: "free", method: "POST", body: { email: users.free.email } })).status, 403);
    assert.equal((await call("/api/admin/ecosystem/plans", { user: "admin" })).status, 200);
  });

  test("a granted subscription unlocks premium, and revoking locks it again", async () => {
    const g = await (await call("/api/admin/ecosystem/subscriptions", { user: "admin", method: "POST", body: { email: users.other.email } })).json();
    assert.equal((await call("/api/tourism/scenes/geological-explorer", { user: "other" })).status, 200);
    await call(`/api/admin/ecosystem/subscriptions/${g.subscription.id}`, { user: "admin", method: "DELETE" });
    assert.equal((await call("/api/tourism/scenes/geological-explorer", { user: "other" })).status, 403);
  });

  test("an expired subscription does not grant premium", async () => {
    await pool.query(
      `INSERT INTO user_subscriptions (user_id, plan_code, starts_at, ends_at) VALUES ($1,'premium', NOW() - interval '40 days', NOW() - interval '1 day')`,
      [users.other.id],
    );
    assert.equal((await call("/api/tourism/scenes/geological-explorer", { user: "other" })).status, 403);
  });

  test("contributions cannot be listed or deleted anonymously", async () => {
    assert.equal((await call("/api/contributions")).status, 401);
    assert.equal((await call("/api/contributions/1", { method: "DELETE" })).status, 401);
    assert.equal((await call("/api/contributions/1", { user: "free", method: "DELETE" })).status, 403);
  });

  test("users cannot remove another user's saved item", async () => {
    const saved = await (await call("/api/saved", { user: "free", method: "POST", body: { itemType: "destination", itemId: 1, itemTitle: "x" } })).json();
    assert.ok(saved.id);
    assert.equal((await call("/api/saved/1?type=destination", { user: "other", method: "DELETE" })).status, 404);
    const mine = await (await call("/api/saved", { user: "free" })).json();
    assert.ok(mine.items.some((i) => i.item_type === "destination"));
  });
});
