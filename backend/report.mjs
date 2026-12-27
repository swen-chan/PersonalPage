import { existsSync, readFileSync } from "node:fs";

const bundled = new URL("./analytics-links.json", import.meta.url);
const links = JSON.parse(readFileSync(existsSync(bundled) ? bundled : new URL("../analytics-links.json", import.meta.url)));
const pages = {
  home: { overview: "概览", work: "代表项目", experience: "经历", contact: "联系" },
  communications: {
    intro: "开场", "trader-trainer": "产品发布", school: "教程", virtuals: "商务拓展",
    hermes: "AI 审核", writing: "财经写作", contact: "联系",
  },
};
const projects = {
  "trader-trainer": "Trader Trainer", xiangji: "乡集", fundesci: "FunDeSci", puff: "Puff", "deal-agent": "Deal Agent",
};
const devices = { desktop: "电脑", mobile: "手机", tablet: "平板" };
const sources = {
  direct: "直接访问或未知", internal: "站内", github: "GitHub", linkedin: "LinkedIn",
  x: "X", wechat: "微信", search: "搜索引擎", other: "其他网站",
};

function exactKeys(obj, keys) {
  return obj && typeof obj === "object" && !Array.isArray(obj)
    && Object.keys(obj).length === keys.length && keys.every(k => Object.hasOwn(obj, k));
}

// Do not accept raw paths, link destinations, user IDs or client-provided timestamps.
export function validBatch(batch) {
  if (!exactKeys(batch, ["page", "lang", "device", "source", "events"])) return false;
  const { page, lang, device, source, events } = batch;
  if (![page, lang, device, source].every(x => typeof x === "string")
      || !Object.hasOwn(pages, page) || !["zh", "en"].includes(lang)
      || !Object.hasOwn(devices, device) || !Object.hasOwn(sources, source)
      || !Array.isArray(events) || !events.length || events.length > 40) return false;

  return events.every(event => {
    if (!exactKeys(event, ["type", "key", "value"])) return false;
    const { type, key, value } = event;
    if (typeof key !== "string" || !Number.isSafeInteger(value) || value < 1) return false;
    if (["active", "section", "project"].includes(type) ? value > 60000 : value !== 1) return false;
    switch (type) {
      case "view": case "visit": case "active": return key === page;
      case "section": case "seen": return Object.hasOwn(pages[page], key);
      case "project": case "select": case "exposure": case "outbound":
        return page === "home" && Object.hasOwn(projects, key);
      case "link":
        return Object.hasOwn(links, key) && !(page === "home" ? key.startsWith("article.") : key.startsWith("project."));
      default: return false;
    }
  });
}

function shift(day, delta) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}
function totals() {
  return { visits: 0, views: 0, activeMs: 0, clicks: 0, contacts: 0 };
}
function increment(total, { type, key, value }) {
  if (type === "view") total.views += value;
  if (type === "visit") total.visits += value;
  if (type === "active") total.activeMs += value;
  if (type === "link") {
    total.clicks += value;
    if (key.startsWith("contact.")) total.contacts += value;
  }
}
function groups(dictionary, counts) {
  return Object.entries(dictionary).map(([id, name]) => ({ id, name, count: counts.get(id) || 0 }))
    .filter(row => row.count > 0).sort((a, b) => b.count - a.count);
}

export function summarize({ today, rows, hourly = [] }, days) {
  const start = shift(today, 1 - days);
  const summary = totals(), previous = totals();
  const dates = Array.from({ length: days }, (_, i) => ({ day: shift(start, i), ...totals() }));
  const daily = new Map(dates.map(item => [item.day, item]));
  const counts = { source: new Map(), device: new Map(), link: new Map(), language: new Map() };
  const cards = Object.entries(projects).map(([id, name]) => ({
    id, name, exposure: 0, select: 0, project: 0, outbound: 0,
  }));
  const sections = Object.entries(pages).flatMap(([page, items]) =>
    Object.entries(items).map(([id, name]) => ({ page, id, name, seen: 0, section: 0 })));
  for (const row of rows) {
    const { day, type, key, page, lang, value } = row;
    if (day < start) {
      if (day >= shift(start, -days)) increment(previous, row);
      continue;
    }
    if (!daily.has(day)) continue;
    increment(summary, row);
    increment(daily.get(day), row);
    if (["exposure", "select", "project", "outbound"].includes(type)) {
      const card = cards.find(item => item.id === key);
      if (card) card[type] += value;
    } else if (type === "section" || type === "seen") {
      const part = sections.find(item => item.id === key && item.page === page);
      if (part) part[type] += value;
    } else {
      const group = type === "view" ? counts.language : counts[type];
      const category = type === "view" ? lang : key;
      if (group) group.set(category, (group.get(category) || 0) + value);
    }
  }
  const series = days > 1 ? dates : Array.from({ length: 24 }, (_, hour) => {
    const entry = hourly.find(item => item.hour === hour);
    return { hour, views: entry?.views || 0, visits: entry?.visits || 0 };
  });
  return {
    start, today, days, summary, previous, series, projects: cards, sections,
    links: groups(links, counts.link), sources: groups(sources, counts.source),
    devices: groups(devices, counts.device), languages: groups({ zh: "中文", en: "英文" }, counts.language),
  };
}
