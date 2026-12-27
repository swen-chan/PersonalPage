import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { createApi } from "./api.mjs";
import { openStore } from "./store.mjs";

const origin = "https://swenchan.me";
const password = "local-test-password";

test("cross-site admin sessions work across instances, expire, and cannot be reused after logout", async t => {
  const store = await openStore(":memory:");
  t.after(() => store.close());
  let now = Date.now();
  const records = new Map();
  const cloudSessions = {
    issue: (key, expires) => records.set(key, expires),
    valid: (key, time) => records.get(key) > time,
    revoke: key => records.delete(key),
  };
  const gateway = () => createApi({ store, origins: [origin], clock: () => now, cloudSessions,
    passwordHash: createHash("sha256").update(password).digest("hex") });
  const call = (path, method, token) => gateway()(new Request("https://api.example/api/analytics/" + path, {
    method, headers: { origin, "content-type": "application/json", authorization: "Bearer " + token },
    body: path === "login" && method === "POST" ? JSON.stringify({ password, token }) : undefined,
  }));
  const options = await call("report", "OPTIONS");
  assert.match(options.headers.get("access-control-allow-headers"), /Authorization/);
  assert.equal(options.headers.get("access-control-allow-origin"), origin);
  assert.equal((await call("login", "POST")).status, 400);
  assert.equal((await call("login", "POST", "invalid")).status, 400);
  const token = "a1".repeat(32);
  const login = await call("login", "POST", token);
  assert.equal(login.headers.get("set-cookie"), null);
  assert.equal(login.status, 204);
  assert.equal(await login.text(), "");
  assert(!records.has(token));
  assert.equal((await call("report", "GET", token)).status, 200);
  assert.equal((await call("logout", "POST", token)).status, 204);
  assert.equal((await call("report", "GET", token)).status, 401);
  const next = "b2".repeat(32);
  assert.equal((await call("login", "POST", next)).status, 204);
  now += 8 * 3600 * 1000;
  assert.equal((await call("report", "GET", next)).status, 401);
});
const event = (type, key, value = 1) => ({ type, key, value });
const home = {
  page: "home", lang: "zh", source: "github", device: "mobile",
  events: [event("visit", "home"), event("view", "home")],
};

async function fixture(t) {
  const store = await openStore(":memory:");
  t.after(() => store.close());
  let time = Date.parse("2026-12-31T15:59:59Z");
  const api = createApi({ store, origins: [origin], password, clock: () => time });
  function request(path, body, headers = {}) {
    return api(new Request("https://stats.swenchan.me/api/analytics/" + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { origin, "content-type": path === "collect" ? "text/plain;charset=UTF-8" : "application/json", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }));
  }
  async function login() {
    const response = await request("login", { password });
    assert.equal(response.status, 204);
    const cookie = response.headers.get("set-cookie");
    assert.match(cookie, /^__Host-swen_session=[a-f0-9]+;/);
    for (const flag of ["Secure", "HttpOnly", "SameSite=Strict", "Max-Age=28800", "Path=/"]) {
      assert.ok(cookie.split("; ").includes(flag), flag);
    }
    assert.doesNotMatch(cookie, /Domain=/i);
    return cookie.split(";")[0];
  }
  async function report(cookie, days = 7) {
    const response = await request("report?days=" + days, undefined, { cookie });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    return response.json();
  }
  return { request, login, report, advance(ms) { time += ms; } };
}

test("reports require an authenticated, unexpired session and reject other origins", async (t) => {
  const { request, login, advance } = await fixture(t);
  assert.equal((await request("report")).status, 401);
  assert.equal((await request("login", { password: "wrong" })).status, 401);
  const cookie = await login();
  const foreign = { origin: "https://other.example", cookie };
  for (const [path, body] of [["report"], ["collect", home], ["login", { password }], ["logout", {}]]) {
    const response = await request(path, body, foreign);
    assert.equal(response.status, 403);
    assert.equal(response.headers.has("access-control-allow-origin"), false);
  }
  assert.equal((await request("report?days=8", undefined, { cookie })).status, 400);
  const logout = await request("logout", {}, { cookie });
  assert.equal(logout.status, 204);
  assert.match(logout.headers.get("set-cookie"), /Max-Age=0/);
  assert.equal((await request("report", undefined, { cookie })).status, 401);
  const next = await login();
  advance(8 * 3600 * 1000);
  assert.equal((await request("report", undefined, { cookie: next })).status, 401);
});

test("invalid batches are rejected in full and privacy requests and crawlers leave no data", async (t) => {
  const { request, login, report } = await fixture(t);
  const cookie = await login();
  assert.equal((await request("collect", home, { "content-type": "application/json" })).status, 415);
  for (const data of [
    "{", null, { ...home, userId: "test" }, { ...home, source: "https://example.com/?id=123" },
    { ...home, page: "admin" }, { ...home, events: [] }, { ...home, events: Array(41).fill(home.events[0]) },
    ...[
      event("link", "https://example.com/"), event("section", "school", 2500),
      event("project", "missing", 1000), event("active", "home", 60001), event("select", "puff", 2),
      { ...event("view", "home"), url: "/?token=redacted" },
    ].map(invalid => ({ ...home, events: [...home.events, invalid] })),
  ]) assert.equal((await request("collect", data)).status, 400);
  for (const headers of [{ dnt: "1" }, { "sec-gpc": "1" }, { "user-agent": "ExampleBot/1.0" }]) {
    assert.equal((await request("collect", home, headers)).status, 204);
  }
  const empty = await report(cookie);
  assert.deepEqual(empty.summary, { visits: 0, views: 0, clicks: 0, activeMs: 0, contacts: 0 });
  assert.deepEqual(empty.links, []);
  assert.ok(empty.projects.every(row => row.exposure === 0 && row.outbound === 0));
});

test("Shanghai day boundaries, dwell denominators and link totals survive the full API path", async (t) => {
  const { request, login, report, advance } = await fixture(t);
  const cookie = await login();
  assert.equal((await request("collect", home)).status, 204);
  advance(1000);
  assert.equal((await request("collect", { ...home, events: [
    ...home.events, event("active", "home", 8500), event("seen", "work"), event("section", "work", 6500),
    event("exposure", "puff"), event("project", "puff", 4000), event("select", "puff"),
    event("outbound", "puff"), event("link", "project.puff.website"), event("link", "project.puff.website"),
  ] })).status, 204);
  assert.equal((await request("collect", { ...home, page: "communications", lang: "en", events: [
    event("view", "communications"), event("active", "communications", 3500), event("link", "contact.email"),
  ] })).status, 204);
  const today = await report(cookie, 1);
  assert.equal(today.today, "2027-01-01");
  assert.equal(today.previous.visits, 1);
  assert.deepEqual(today.summary, { views: 2, visits: 1, clicks: 3, contacts: 1, activeMs: 12000 });
  assert.equal(today.series.length, 24);
  assert.deepEqual(today.series[0], { hour: 0, visits: 1, views: 2 });
  assert.deepEqual(today.links.map(({ id, count }) => [id, count]), [["project.puff.website", 2], ["contact.email", 1]]);
  const project = today.projects.find(row => row.id === "puff");
  assert.deepEqual([project.exposure, project.project, project.select, project.outbound], [1, 4000, 1, 1]);
  const section = today.sections.find(row => row.id === "work");
  assert.deepEqual([section.seen, section.section], [1, 6500]);
  assert.deepEqual(today.languages.map(row => row.count), [1, 1]);
  assert.equal(today.sources[0].count, 1);
  assert.equal(today.devices[0].count, 1);
  for (const days of [7, 30, 90]) {
    const period = await report(cookie, days);
    assert.equal(period.series.length, days);
    assert.equal(period.series.at(-2).day, "2026-12-31");
    assert.equal(period.summary.visits, 2);
    assert.equal(period.previous.visits, 0);
  }
});
