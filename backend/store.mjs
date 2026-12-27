import { isAbsolute } from "node:path";
import { DuckDBInstance, listValue, structValue } from "@duckdb/node-api";

const clock = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai",
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
});

function shanghaiTime(now) {
  const parts = Object.fromEntries(clock.formatToParts(now).map(({ type, value }) => [type, value]));
  return { day: [parts.year, parts.month, parts.day].join("-"), hour: Number(parts.hour) };
}

// The only time buckets finer than a day are the two traffic counters.
// Collapsing repeated keys before the upsert also makes a batch one atomic write.
const upsert = `
  INSERT INTO totals
  SELECT $day::DATE, $page, $lang, e.kind, e.label,
         CASE WHEN e.kind IN ('visit', 'view') THEN $hour ELSE -1 END AS slot,
         sum(e.amount)
  FROM (SELECT unnest($events) AS e)
  GROUP BY ALL
  ON CONFLICT DO UPDATE SET amount = totals.amount + excluded.amount`;

export async function openStore(path) {
  if (path !== ":memory:" && !isAbsolute(path)) throw new TypeError("Expected an absolute database path");
  const db = await DuckDBInstance.create(path, { threads: "2", enable_external_access: "false" });
  let connection;
  try {
    connection = await db.connect();
    (await connection.run(`
      CREATE TABLE IF NOT EXISTS totals (
        day DATE, page VARCHAR, lang VARCHAR, kind VARCHAR, label VARCHAR,
        slot SMALLINT, amount BIGINT NOT NULL,
        PRIMARY KEY (day, page, lang, kind, label, slot)
      )`)).closeSync();
  } catch (error) {
    connection?.disconnectSync();
    db.closeSync();
    throw error;
  }

  // DuckDB runs one operation per connection. Keep both parts of a report
  // together and let a failed batch reject its caller without blocking later work.
  let pending = Promise.resolve();
  let closing;
  function queue(operation) {
    if (closing) return Promise.reject(new Error("Analytics store closed"));
    const result = pending.then(operation);
    pending = result.catch(() => {});
    return result;
  }

  async function read(sql, params) {
    const reader = await connection.runAndReadAll(sql, params);
    try {
      return reader.getRowObjectsJS();
    } finally {
      reader.closeSync();
    }
  }

  return {
    async add({ page, lang, source, device, events }, now = new Date()) {
      const counters = [];
      for (const { type, key, value } of events) {
        counters.push(structValue({ kind: type, label: key, amount: value }));
        if (type === "visit") {
          counters.push(structValue({ kind: "source", label: source, amount: value }));
          counters.push(structValue({ kind: "device", label: device, amount: value }));
        }
      }
      const params = { ...shanghaiTime(now), page, lang, events: listValue(counters) };
      return queue(async () => {
        (await connection.run(upsert, params)).closeSync();
      });
    },

    async report(days, now = new Date()) {
      if (![1, 7, 30, 90].includes(days)) throw new RangeError("Unsupported report length");
      const { day: today } = shanghaiTime(now);
      return queue(async () => {
        const rows = await read(`
          SELECT day::VARCHAR AS day, page, lang, kind AS "type", label AS "key",
                 sum(amount)::DOUBLE AS "value"
          FROM totals
          WHERE day BETWEEN $today::DATE - $offset::INTEGER AND $today::DATE
          GROUP BY ALL ORDER BY day, page, lang, kind, label`,
        { today, offset: days * 2 - 1 });
        if (days !== 1) return { today, rows };
        const hourly = await read(`
          SELECT slot AS "hour",
                 sum(CASE WHEN kind = 'view' THEN amount ELSE 0 END)::DOUBLE AS views,
                 sum(CASE WHEN kind = 'visit' THEN amount ELSE 0 END)::DOUBLE AS visits
          FROM totals
          WHERE day = $today::DATE AND slot >= 0
          GROUP BY slot ORDER BY slot`, { today });
        return { today, rows, hourly };
      });
    },

    close() {
      closing ??= pending.then(() => {
        connection.disconnectSync();
        db.closeSync();
      });
      return closing;
    },
  };
}
