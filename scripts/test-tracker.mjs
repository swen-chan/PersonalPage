import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { validBatch } from "../backend/report.mjs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const script = read("analytics.js");
const links = JSON.parse(read("analytics-links.json"));

// A monotonic clock and explicit lifecycle events keep these tests deterministic and offline.
function browser({ articles = false, api = "/metrics/", storage = new Map(), search = "", privacy = {}, hidden = false } = {}) {
  let now = 0, heartbeat;
  const requests = [], handlers = {};
  const on = (type, handler) => { handlers[type] = handler; };
  const emit = (type, event) => handlers[type]?.(event);
  const section = {
    id: articles ? "school" : "work",
    getBoundingClientRect: () => ({ top: -100, bottom: 2900, height: 3000 }),
  };
  const project = {
    ...section, dataset: { project: "puff" }, active: true,
    classList: { contains: () => project.active },
  };
  const document = {
    addEventListener: on, visibilityState: hidden ? "hidden" : "visible",
    documentElement: { lang: "zh-Hans", classList: { contains: () => articles } },
    querySelectorAll: selector => selector.startsWith(".project-card") ? (articles ? [] : [project]) : [section],
    referrer: "https://github.com/example?token=SECRET",
  };
  runInNewContext(script, {
    document, window: { SWEN_ANALYTICS: { api }, addEventListener: on },
    location: { origin: "https://swenchan.me", search }, URL, URLSearchParams, innerHeight: 720,
    navigator: { userAgent: "Mobile", ...privacy },
    Date: { now: () => 1_800_000_000_000 + now }, performance: { now: () => now },
    setInterval: fn => { heartbeat = fn; }, clearInterval: () => { heartbeat = null; },
    requestAnimationFrame: fn => fn(), cancelAnimationFrame: () => {},
    sessionStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    fetch: async (url, options) => requests.push({ url, options, body: JSON.parse(options.body) }),
  });
  return {
    requests, project, emit, tick: ms => { now += ms; }, checkpoint: () => heartbeat?.(),
    visible: yes => { document.visibilityState = yes ? "visible" : "hidden"; emit("visibilitychange"); },
    events: type => requests.flatMap(r => r.body.events).filter(event => event.type === type),
  };
}

test("opt-outs, previews and inactive configuration issue no requests", () => {
  for (const config of [{ api: "" }, { privacy: { globalPrivacyControl: true } }, { privacy: { doNotTrack: "1" } },
    { search: "?preview=1" }, { search: "?mode=preview" }]) {
    const b = browser(config);
    b.visible(true);
    b.checkpoint();
    assert.equal(b.requests.length, 0);
  }
});

test("a single visit covers both pages without sending identifiers or URLs", () => {
  const storage = new Map();
  const a = browser({ storage, search: "?token=SECRET" });
  const { url, options, body } = a.requests[0];
  assert.equal(url, "/metrics/collect");
  assert.equal(options.headers["Content-Type"], "text/plain");
  assert.equal(options.keepalive, true);
  assert.equal(options.credentials, "omit");
  assert.equal(options.referrerPolicy, "origin");
  assert.deepEqual(body, {
    page: "home", lang: "zh", device: "mobile", source: "github",
    events: [{ type: "view", key: "home", value: 1 }, { type: "visit", key: "home", value: 1 }],
  });
  assert.equal(storage.size, 1);
  const b = browser({ storage, articles: true });
  assert.equal(b.events("visit").length, 0);
  assert.equal(b.events("view")[0].key, "communications");
  b.visible(false);
  b.tick(30 * 60000);
  b.visible(true);
  assert.equal(b.events("visit").length, 1);
});

test("long sections, continuous two-second threshold, background and BFCache", () => {
  const b = browser({ hidden: true, articles: true });
  assert.equal(b.requests.length, 0);
  b.visible(true);
  b.tick(1999);
  b.visible(false);
  b.emit("pagehide");
  b.tick(12345);
  b.visible(true);
  b.emit("pageshow");
  b.tick(2000);
  b.checkpoint();
  b.tick(750);
  b.visible(false);
  assert.deepEqual(b.events("active").map(e => e.value), [1999, 2000, 750]);
  assert.deepEqual(b.events("section").map(e => e.value), [2000, 750]);
  assert.deepEqual(b.events("seen"), [{ type: "seen", key: "school", value: 1 }]);
  assert.equal(b.events("view").length, 1);
  assert(b.requests.every(r => validBatch(r.body)));
});

test("autoplay only contributes exposure, explicit selections and link clicks remain distinct", () => {
  const b = browser();
  b.tick(3500);
  b.project.active = false;
  const change = userInitiated => b.emit("projectchange", { detail: { slug: "puff", userInitiated } });
  change(false);
  b.checkpoint();
  assert.deepEqual(b.events("project"), [{ type: "project", key: "puff", value: 3500 }]);
  assert.equal(b.events("select").length, 0);
  change(true);
  change(true);
  assert.equal(b.events("select").length, 2);
  const link = { dataset: { projectLink: "website" }, closest: () => b.project };
  for (let i = 0; i < 2; i++) b.emit("click", { type: "click", target: { closest: () => link } });
  assert.equal(b.events("exposure").length, 1);
  assert.equal(b.events("outbound").length, 1);
  assert.deepEqual(b.events("link").map(e => e.key), ["project.puff.website", "project.puff.website"]);
  assert(b.requests.every(r => validBatch(r.body)));
});

test("navigating away settles time before pagehide even when session storage is read-only", () => {
  const b = browser({ storage: { get: () => undefined, set: () => { throw Error("Unavailable"); } } });
  b.tick(2500);
  const link = { dataset: { statLink: "nav.communications" }, closest: () => null };
  b.emit("click", { type: "click", target: { closest: () => link } });
  assert.deepEqual(b.events("section"), [{ type: "section", key: "work", value: 2500 }]);
  b.tick(5);
  b.emit("pagehide");
  assert.deepEqual(b.events("active").map(e => e.value), [2500, 5]);
  assert.equal(b.events("visit").length, 1);
  assert(b.requests.every(r => validBatch(r.body)));
});

test("both language pairs load config before the tracker and use known link keys", () => {
  for (const prefix of ["", "zh/"]) {
    for (const page of ["index.html", "communications/index.html"]) {
      const html = read(prefix + page);
      assert.match(html, /analytics-config\.js" defer><\/script>\s*<script src="(\.\.\/)*analytics\.js" defer>/);
      for (const [, key] of html.matchAll(/data-stat-link="([^"]+)"/g)) assert.ok(links[key], key);
    }
  }
});

test("an open tab requalifies exposure after Shanghai midnight without another pageview", () => {
  const b = browser();
  b.tick(2500);
  b.checkpoint();
  b.visible(false);
  b.tick(86400000);
  b.visible(true);
  const link = { dataset: { projectLink: "website" }, closest: () => b.project };
  b.emit("click", { type: "click", target: { closest: () => link } });
  assert.equal(b.events("exposure").length, 2);
  assert.equal(b.events("outbound").length, 1);
  assert.equal(b.events("view").length, 1);
  assert.equal(b.events("visit").length, 2);
});
