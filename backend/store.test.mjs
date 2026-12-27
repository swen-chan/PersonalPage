import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { openStore } from "./store.mjs";

const midnight = new Date("2026-12-31T16:00:00Z");
const home = {
  page: "home", lang: "zh", device: "mobile", source: "github",
  events: [{ type: "view", key: "home", value: 1 }],
};

test("concurrent batches merge duplicate counters and count entry dimensions once per visit", async (t) => {
  const store = await openStore(":memory:");
  t.after(() => store.close());
  const entry = {
    ...home,
    events: [
      ...home.events, { type: "visit", key: "home", value: 1 },
      { type: "link", key: "contact.email", value: 1 },
      { type: "link", key: "contact.email", value: 1 },
      { type: "active", key: "home", value: 60000 },
      { type: "active", key: "home", value: 246 },
    ],
  };
  const writes = Array.from({ length: 24 }, () => store.add(entry, midnight));
  writes.push(store.add(home, new Date("2027-01-01T04:59:59Z")));
  const report = store.report(1, new Date("2027-01-01T06:00:00Z"));
  await Promise.all(writes);
  const { rows, hourly } = await report;
  assert.deepEqual(rows, [
    ["active", "home", 60246 * 24], ["device", "mobile", 24],
    ["link", "contact.email", 48], ["source", "github", 24],
    ["view", "home", 25], ["visit", "home", 24],
  ].map(([type, key, value]) => ({ day: "2027-01-01", page: "home", lang: "zh", type, key, value })));
  assert.deepEqual(hourly, [{ hour: 0, visits: 24, views: 24 }, { hour: 12, visits: 0, views: 1 }]);
});

test("Shanghai midnight separates days and report windows include the full prior period", async (t) => {
  const store = await openStore(":memory:");
  t.after(() => store.close());
  assert.deepEqual(await store.report(1, midnight), { today: "2027-01-01", rows: [], hourly: [] });
  const periods = [1, 7, 30, 90];
  const ages = [-1, 0, ...periods.flatMap((days) => [days * 2 - 1, days * 2])];
  for (const age of ages) {
    await store.add(home, new Date(midnight.getTime() - age * 86400000));
  }
  await store.add(home, new Date(midnight.getTime() - 1));
  for (const days of periods) {
    const { rows, today } = await store.report(days, midnight);
    assert.equal(today, "2027-01-01");
    assert.equal(rows.length, ages.filter((age) => age >= 0 && age < days * 2).length);
    assert.equal(rows.at(-1).day, today);
    assert.equal(rows.at(-2).day, "2026-12-31");
    assert.equal(rows.at(-2).value, 2);
  }
  assert.deepEqual((await store.report(1, midnight)).hourly, [{ hour: 0, views: 1, visits: 0 }]);
  await assert.rejects(store.report(90.5), RangeError);
});

test("close drains writes, persisted counts remain isolated by language, page and key", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "swen-analytics-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const path = join(dir, "stats.duckdb");
  const store = await openStore(path);
  const communications = {
    ...home, page: "communications", lang: "en",
    events: [{ type: "view", key: "communications", value: 1 }],
  };
  await Promise.all([
    store.add(home, midnight), store.add({ ...home, lang: "en" }, midnight),
    store.add(communications, midnight), store.close(), store.close(),
  ]);
  await assert.rejects(store.add(home, midnight), /closed/);
  const restored = await openStore(path);
  try {
    const { rows, hourly } = await restored.report(1, midnight);
    assert.deepEqual(rows.map(({ page, lang, key, value }) => [page, lang, key, value]), [
      ["communications", "en", "communications", 1],
      ["home", "en", "home", 1],
      ["home", "zh", "home", 1],
    ]);
    assert.deepEqual(hourly, [{ hour: 0, visits: 0, views: 3 }]);
  } finally {
    await restored.close();
  }
});
