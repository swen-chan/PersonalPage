import { validBatch } from "./report.mjs";

const clock = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", hourCycle: "h23",
});

function shanghaiTime(now) {
  const parts = Object.fromEntries(clock.formatToParts(now).map(({ type, value }) => [type, value]));
  return { day: [parts.year, parts.month, parts.day].join("-"), hour: Number(parts.hour) };
}

// The SDK does not upsert on update. Only the empty document can race at
// midnight. Never retry an increment whose result is unknown.
async function increment(collection, id, patch) {
  const update = async () => {
    const result = await collection.where({ _id: id }).update(patch);
    if (result.code || ![0, 1].includes(result.updated)) throw new Error("Metrics update failed");
    return result.updated;
  };
  if (await update()) return;
  try {
    const result = await collection.add({ _id: id, version: 1 });
    if (result.code) throw new Error("Metrics initialization failed");
  } catch (error) {
    // If another instance already created it, this is the first increment.
    if (await update()) return;
    throw error;
  }
  if (!await update()) throw new Error("Metrics document missing");
}

export function cloudStore(db, scope = "live") {
  if (scope !== "live" && scope !== "check") throw new RangeError("Unsupported metrics scope");
  const collection = db.collection("swen_site_metrics");
  const idFor = day => scope + "_" + day;
  return {
    async add(batch, now = new Date()) {
      if (!validBatch(batch)) throw new TypeError("Invalid metrics batch");
      const { day, hour } = shanghaiTime(now);
      const { page, lang, events, source, device } = batch;
      const totals = new Map();
      const count = (field, n) => totals.set(field, (totals.get(field) || 0) + n);
      // Dots in approved link IDs must never be interpreted as field paths.
      const field = (type, key) => "m_" + [page, lang, type, key.replaceAll(".", "_")].join("_");
      for (const { type, key, value } of events) {
        count(field(type, key), value);
        if (type === "visit" || type === "view") count("h_" + hour + "_" + type, value);
        if (type === "visit") {
          count(field("source", source), value);
          count(field("device", device), value);
        }
      }
      const patch = Object.fromEntries(Array.from(totals, ([k, v]) => [k, db.command.inc(v)]));
      await increment(collection, idFor(day), patch);
    },

    async report(days, now = new Date()) {
      if (![1, 7, 30, 90].includes(days)) throw new RangeError("Unsupported report length");
      const { day: today } = shanghaiTime(now);
      const last = Date.parse(today + "T00:00:00Z");
      const ids = Array.from({ length: days * 2 }, (_, i) =>
        idFor(new Date(last - i * 86400000).toISOString().slice(0, 10)));
      const rows = [], hours = new Map();
      for (let i = 0; i < ids.length; i += 20) {
        const chunk = ids.slice(i, i + 20);
        const result = await collection.where({ _id: db.command.in(chunk) }).limit(chunk.length).get();
        if (result.code || !Array.isArray(result.data)) throw new Error("Metrics query failed");
        for (const document of result.data) {
          if (!chunk.includes(document._id)) continue;
          const day = document._id.slice(-10);
          for (const [name, value] of Object.entries(document)) {
            if (!Number.isSafeInteger(value) || value < 1) continue;
            const metric = /^m_(home|communications)_(zh|en)_([a-z]+)_([a-z0-9_-]+)$/.exec(name);
            if (metric) {
              const [, page, lang, type, key] = metric;
              rows.push({ day, page, lang, type, key: key.replaceAll("_", "."), value });
            } else if (days === 1 && day === today) {
              const bucket = /^h_([0-9]|1[0-9]|2[0-3])_(view|visit)$/.exec(name);
              if (!bucket) continue;
              const hour = Number(bucket[1]);
              if (!hours.has(hour)) hours.set(hour, { hour, views: 0, visits: 0 });
              hours.get(hour)[bucket[2] + "s"] = value;
            }
          }
        }
      }
      rows.sort((a, b) => a.day.localeCompare(b.day) || a.page.localeCompare(b.page)
        || a.lang.localeCompare(b.lang) || a.type.localeCompare(b.type) || a.key.localeCompare(b.key));
      if (days !== 1) return { today, rows };
      return { today, rows, hourly: [...hours.values()].sort((a, b) => a.hour - b.hour) };
    },
  };
}
