import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cloudStore } from "./cloud-store.mjs";
import { makeGateway } from "./cloud.mjs";

const midnight = new Date("2026-12-31T16:00:00Z");
const home = {
  page: "home", lang: "zh", source: "github", device: "mobile",
  events: [
    { type: "view", key: "home", value: 1 }, { type: "visit", key: "home", value: 1 },
    { type: "link", key: "project.deal-agent.video", value: 1 },
    { type: "link", key: "project.deal-agent.video", value: 1 },
    { type: "active", key: "home", value: 12025 },
  ],
};

function memoryDB() {
  const docs = new Map(), queries = [];
  const db = {
    docs, queries,
    command: { inc: amount => ({ amount }), in: ids => ({ ids }), lte: timestamp => ({ timestamp }) },
    collection(name) {
      assert.equal(name, "swen_site_metrics");
      return {
        async add(document) {
          if (docs.has(document._id)) throw new Error("Duplicate document");
          docs.set(document._id, { ...document });
          return { id: document._id };
        },
        doc(id) {
          return { async set(data) { docs.set(id, { _id: id, ...data }); return {}; } };
        },
        where({ _id, expiresAt }) {
          return {
            async remove() {
              if (expiresAt) {
                for (const [id, doc] of docs) if (doc.expiresAt <= expiresAt.timestamp) docs.delete(id);
              } else {
                for (const id of _id.ids) docs.delete(id);
              }
              return {};
            },
            async update(patch) {
              const doc = docs.get(_id);
              if (!doc) return { updated: 0 };
              for (const [field, { amount }] of Object.entries(patch)) {
                assert.match(field, /^[a-z0-9_-]+$/);
                assert.ok(Number.isSafeInteger(amount));
                doc[field] = (doc[field] || 0) + amount;
              }
              return { updated: 1 };
            },
            limit(n) {
              assert.equal(n, _id.ids.length);
              assert.ok(n <= 20);
              queries.push(_id.ids);
              return { get: async () => ({ data: _id.ids.map(id => docs.get(id)).filter(Boolean) }) };
            },
          };
        },
      };
    },
  };
  return db;
}

test("gateway isolates verification traffic and rejects absent, revoked and foreign sessions", async () => {
  const db = memoryDB(), password = "gateway-test-password", token = "ab".repeat(32);
  const verifier = createHash("sha256").update(password).digest("hex");
  const call = (path, body, agent = "Swen-SiteCheck/1.0", origin = "https://swenchan.me") =>
    makeGateway(db, verifier)({
      path: "/api/swen-stats/" + path, queryStringParameters: { days: "1" },
      httpMethod: body ? "POST" : "GET", body: JSON.stringify(body),
      headers: { Origin: origin, "User-Agent": agent, Authorization: "Bearer " + token,
        "Content-Type": path === "collect" ? "text/plain" : "application/json" },
    });
  assert.equal((await call("report")).statusCode, 401);
  assert.equal((await call("login", { password, token })).statusCode, 204);
  assert.equal((await call("collect", home)).statusCode, 204);
  const report = JSON.parse((await call("report")).body);
  assert.equal(report.days, 1);
  assert.equal(report.summary.views, 1);
  assert.equal(JSON.parse((await call("report", undefined, "browser")).body).summary.views, 0);
  assert.equal((await call("report", undefined, "browser", "https://example.org")).statusCode, 403);
  assert.equal((await call("logout", {})).statusCode, 204);
  assert.equal((await call("report")).statusCode, 401);
});

test("daily counts use atomic increments even on concurrent first writes and isolate check data", async () => {
  const db = memoryDB();
  const live = cloudStore(db), check = cloudStore(db, "check");
  assert.throws(() => cloudStore(db, "other"), RangeError);
  await assert.rejects(live.add({ ...home, referrer: "private" }), TypeError);
  await assert.rejects(live.add({ ...home, events: [{ type: "link", key: "unapproved", value: 1 }] }), TypeError);
  assert.equal(db.docs.size, 0);
  await Promise.all(Array.from({ length: 20 }, () => live.add(home, midnight)));
  await check.add(home, midnight);
  assert.deepEqual([...db.docs.keys()], ["live_2027-01-01", "check_2027-01-01"]);
  const { rows, hourly } = await live.report(1, midnight);
  assert.deepEqual(rows.map(({ type, key, value }) => [type, key, value]), [
    ["active", "home", 240500], ["device", "mobile", 20], ["link", "project.deal-agent.video", 40],
    ["source", "github", 20], ["view", "home", 20], ["visit", "home", 20],
  ]);
  assert.deepEqual(hourly, [{ hour: 0, views: 20, visits: 20 }]);
  assert.deepEqual((await check.report(1, midnight)).hourly, [{ hour: 0, views: 1, visits: 1 }]);
});

test("reports load exactly two periods, split at Shanghai midnight, and preserve language and section", async () => {
  const db = memoryDB();
  const live = cloudStore(db);
  await assert.rejects(live.report(100, midnight), RangeError);
  await live.add(home, new Date(midnight.getTime() - 1));
  await live.add({ ...home, lang: "en", page: "communications",
    events: [{ type: "section", key: "trader-trainer", value: 4500 }] }, midnight);
  const today = await live.report(1, midnight);
  assert.deepEqual(today.hourly, []);
  assert.equal(today.rows[0].day, "2026-12-31");
  assert.deepEqual(today.rows.at(-1), {
    day: "2027-01-01", page: "communications", lang: "en", type: "section", key: "trader-trainer", value: 4500,
  });
  for (const days of [7, 30, 90]) {
    db.queries.length = 0;
    const { rows } = await live.report(days, midnight);
    assert.deepEqual(rows, today.rows);
    const requested = db.queries.flat();
    assert.equal(new Set(requested).size, days * 2);
    assert.equal(requested[0], "live_2027-01-01");
    assert.equal(requested.at(-1), "live_" + new Date(Date.UTC(2027, 0, 2 - days * 2)).toISOString().slice(0, 10));
  }
});

test("ambiguous writes are never retried and read failures are not presented as empty counts", async () => {
  const db = memoryDB();
  let attempts = 0;
  db.collection = () => ({
    where: () => ({
      async update() { attempts++; throw new Error("Timeout"); },
      limit: () => ({ get: async () => ({ code: "DB_ERROR" }) }),
    }),
  });
  const store = cloudStore(db);
  await assert.rejects(store.add(home, midnight), /Timeout/);
  assert.equal(attempts, 1);
  await assert.rejects(store.report(1, midnight), /query failed/);
});
