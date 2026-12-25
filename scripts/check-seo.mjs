import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootUrl = "https://swenchan.me/";
const contactEmail = "hi@swenchan.me";
const zhUrl = rootUrl + "zh/";
const personId = rootUrl + "#swen-chan";
const socialImageUrl = rootUrl + "assets/social/swen-chan-og.png";
const fundesciGithubUrl = "https://github.com/Fundesci";
const traderTrainerGithubUrl = "https://github.com/swen-chan/trader-trainer";
const traderTrainerWebsiteEnUrl = "https://tradertrain.vercel.app/en";
const traderTrainerWebsiteZhUrl = "https://tradertrain.vercel.app/zh";
const xiangjiAwardUrl =
  "https://x.com/SwenChan/status/2127302414114177381?a=lmG_EmDxRGYl27eezCM&s=20";
const recentTechnicalOrg = "FunDeSci / DeSci Asia";

const pages = [
  {
    file: "index.html",
    url: rootUrl,
    lang: "en",
    appLanguage: "en",
    ogLocale: "en_US",
    socialImageAlt:
      "Swen Chan — founder and product and technology builder across AI products, developer tools, and embedded systems.",
  },
  {
    file: "zh/index.html",
    url: zhUrl,
    lang: "zh-Hans",
    appLanguage: "zh",
    ogLocale: "zh_CN",
    socialImageAlt:
      "Swen Chan — 专注 AI 产品、开发者工具与嵌入式系统的创业者及产品技术建设者。",
  },
];

const expectedAlternates = new Map([
  ["en", rootUrl],
  ["zh-Hans", zhUrl],
  ["x-default", rootUrl],
]);

const app = readFileSync(path.join(root, "app.js"), "utf8");
const sitemap = readFileSync(path.join(root, "sitemap.xml"), "utf8");
const robots = readFileSync(path.join(root, "robots.txt"), "utf8");
const domain = readFileSync(path.join(root, "CNAME"), "utf8").trim();
const socialArtwork = readFileSync(path.join(root, "assets/social/swen-chan-og.svg"), "utf8");
assert.equal(domain, new URL(rootUrl).hostname, "Pages domain must match canonical host");
assert.ok(socialArtwork.includes(">" + domain + "</text>"), "Social artwork must show the public domain");
assert.equal(app.match(/email:\s*["']([^"']+)["']/)?.[1], contactEmail, "Runtime contact email");

function escapeRegExp(value) {
  return value.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&");
}

function getTags(html, tagName) {
  return [...html.matchAll(new RegExp("<" + tagName + "\\b[^>]*>", "gi"))].map(
    (match) => match[0],
  );
}

function getAttribute(tag, name) {
  const match = tag.match(
    new RegExp("\\b" + escapeRegExp(name) + "\\s*=\\s*[\"']([^\"']+)[\"']", "i"),
  );
  return match?.[1] ?? null;
}

function getMeta(html, attribute, key) {
  const matches = getTags(html, "meta").filter(
    (tag) => getAttribute(tag, attribute) === key,
  );
  assert.equal(
    matches.length,
    1,
    attribute + "=" + key + " must appear exactly once",
  );
  return getAttribute(matches[0], "content");
}

function getSingleLink(html, rel) {
  const matches = getTags(html, "link").filter(
    (tag) => getAttribute(tag, "rel") === rel,
  );
  assert.equal(matches.length, 1, "rel=" + rel + " must appear exactly once");
  return matches[0];
}

function getJsonLd(html) {
  const match = html.match(
    /<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/i,
  );
  assert.ok(match, "JSON-LD block must exist");
  return JSON.parse(match[1]);
}

function assertAlternateSet(html, pageName) {
  const links = getTags(html, "link").filter(
    (tag) => getAttribute(tag, "rel") === "alternate",
  );
  assert.equal(links.length, expectedAlternates.size, pageName + " alternate count");

  for (const [language, expectedUrl] of expectedAlternates) {
    const matches = links.filter(
      (tag) => getAttribute(tag, "hreflang") === language,
    );
    assert.equal(
      matches.length,
      1,
      pageName + " must define one " + language + " alternate",
    );
    assert.equal(getAttribute(matches[0], "href"), expectedUrl);
  }
}

function assertLanguageLinks(html, page) {
  const links = getTags(html, "a").filter((tag) =>
    getAttribute(tag, "data-lang-toggle"),
  );
  assert.equal(
    links.length,
    2,
    page.file + " must expose two crawlable language links",
  );

  const expected = new Map([
    ["en", rootUrl],
    ["zh", zhUrl],
  ]);

  for (const [language, expectedUrl] of expected) {
    const matches = links.filter(
      (tag) => getAttribute(tag, "data-lang-toggle") === language,
    );
    assert.equal(matches.length, 1, page.file + " language link: " + language);
    assert.equal(new URL(getAttribute(matches[0], "href"), page.url).href, expectedUrl);
    const expectedCurrent = language === page.appLanguage ? "page" : null;
    assert.equal(getAttribute(matches[0], "aria-current"), expectedCurrent);
  }
}

function assertLocalReferencesExist(html, page) {
  const pageDirectory = path.dirname(path.join(root, page.file));
  const attributePattern = /\b(?:src|href|poster|data-src)=["']([^"']+)["']/gi;

  for (const match of html.matchAll(attributePattern)) {
    const reference = match[1];
    if (/^(?:[a-z]+:|#|\/\/)/i.test(reference)) continue;
    const cleanReference = reference.split(/[?#]/, 1)[0];
    const resolvedPath = path.resolve(pageDirectory, cleanReference);
    assert.ok(
      existsSync(resolvedPath),
      page.file + " local reference must exist: " + reference,
    );
  }
}

for (const page of pages) {
  const filePath = path.join(root, page.file);
  assert.ok(existsSync(filePath), "Missing localized page: " + page.file);
  const html = readFileSync(filePath, "utf8");

  const htmlTag = getTags(html, "html")[0];
  assert.equal(getAttribute(htmlTag, "lang"), page.lang, page.file + " html lang");

  const canonical = getSingleLink(html, "canonical");
  assert.equal(getAttribute(canonical, "href"), page.url, page.file + " canonical");
  assertAlternateSet(html, page.file);
  assertLanguageLinks(html, page);
  const emailLinks = getTags(html, "a")
    .map((tag) => getAttribute(tag, "href"))
    .filter((href) => href?.startsWith("mailto:"));
  assert.deepEqual(emailLinks, Array(2).fill("mailto:" + contactEmail), page.file + " contact links");
  assert.ok(html.includes(" · " + contactEmail + "</a>"), page.file + " visible email");

  assert.equal(getMeta(html, "property", "og:type"), "profile");
  assert.equal(getMeta(html, "property", "og:url"), page.url);
  assert.equal(getMeta(html, "property", "og:locale"), page.ogLocale);
  assert.equal(getMeta(html, "property", "og:image"), socialImageUrl);
  assert.equal(getMeta(html, "property", "og:image:type"), "image/png");
  assert.equal(getMeta(html, "property", "og:image:width"), "1200");
  assert.equal(getMeta(html, "property", "og:image:height"), "630");
  assert.equal(getMeta(html, "property", "og:image:alt"), page.socialImageAlt);
  assert.equal(getMeta(html, "name", "twitter:card"), "summary_large_image");
  assert.equal(getMeta(html, "name", "twitter:creator"), "@SwenChan");
  assert.equal(getMeta(html, "name", "twitter:image"), socialImageUrl);
  assert.equal(getMeta(html, "name", "twitter:image:alt"), page.socialImageAlt);

  const jsonLd = getJsonLd(html);
  const graph = jsonLd["@graph"];
  assert.ok(Array.isArray(graph), "JSON-LD must use an @graph");
  const profilePage = graph.find((item) => item["@type"] === "ProfilePage");
  const person = graph.find((item) => item["@type"] === "Person");
  assert.ok(profilePage, page.file + " JSON-LD must describe a ProfilePage");
  assert.ok(person, page.file + " JSON-LD must describe a Person");
  assert.equal(profilePage["@id"], page.url + "#profile-page");
  assert.equal(profilePage.url, page.url);
  assert.equal(profilePage.inLanguage, page.lang);
  assert.equal(profilePage.mainEntity?.["@id"], personId);
  assert.equal(person["@id"], personId);
  assert.equal(person.url, rootUrl);
  assert.equal(person.name, "Swen Chan");

  const fundesciLink = getTags(html, "a").find(
    (tag) => getAttribute(tag, "href") === fundesciGithubUrl,
  );
  assert.ok(fundesciLink, page.file + " must link to the FunDeSci GitHub organization");
  const traderTrainerGithubLink = getTags(html, "a").find(
    (tag) => getAttribute(tag, "href") === traderTrainerGithubUrl,
  );
  assert.ok(traderTrainerGithubLink, page.file + " must link to the Trader Trainer repository");
  const traderTrainerWebsiteUrl =
    page.lang === "zh-Hans" ? traderTrainerWebsiteZhUrl : traderTrainerWebsiteEnUrl;
  const traderTrainerWebsiteLink = getTags(html, "a").find(
    (tag) => getAttribute(tag, "href") === traderTrainerWebsiteUrl,
  );
  assert.ok(traderTrainerWebsiteLink, page.file + " must link to the Trader Trainer terminal");
  const xiangjiAwardLink = getTags(html, "a").find(
    (tag) =>
      (getAttribute(tag, "href") ?? "").replaceAll("&amp;", "&") === xiangjiAwardUrl,
  );
  assert.ok(xiangjiAwardLink, page.file + " must link to the Xiangji award post on X");
  assert.ok(
    html.includes('data-project="trader-trainer"'),
    page.file + " must include the Trader Trainer project card",
  );
  assert.ok(
    html.includes('data-project="xiangji"'),
    page.file + " must include the Xiangji project card",
  );
  assert.ok(
    html.includes('data-project="fundesci"'),
    page.file + " must include the FunDeSci project card",
  );
  assert.ok(
    html.includes('data-domain="fullstack"'),
    page.file + " must expose the Full Stack constellation entry",
  );
  assert.ok(
    html.includes('data-link="fullstack-web3"'),
    page.file + " must connect the Full Stack constellation node",
  );
  assert.doesNotMatch(
    html,
    /data-domain=["']ai["']/,
    page.file + " must not expose the retired AI constellation entry",
  );
  if (page.lang === "zh-Hans") {
    assert.match(html, /多品种真实历史行情回放与交易模拟器/);
    assert.match(html, /联合发起人及导师/);
  } else {
    assert.match(html, /multi-asset historical market replay and trading simulator/);
    assert.match(html, /Co-Initiator &amp; Tutor/);
  }
  assert.equal(
    [...html.matchAll(/class=["']signal-item["']/g)].length,
    5,
    page.file + " must include all 5 signal items",
  );
  for (const screenId of ["overview", "work", "experience", "contact"]) {
    assert.ok(
      html.includes(`data-screen="${screenId}"`),
      page.file + " must include snap screen: " + screenId,
    );
  }
  assert.ok(
    html.includes(recentTechnicalOrg),
    page.file + " must include the recent FunDeSci technical role",
  );
  assert.doesNotMatch(html, /Shenzhen|深圳/, page.file + " must stay location-neutral");
  assertLocalReferencesExist(html, page);

  if (page.lang === "zh-Hans") {
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "";
    const description = getMeta(html, "name", "description") ?? "";
    const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "";
    const containsChinese = (value) => /[\u3400-\u9fff]/u.test(value);
    assert.ok(containsChinese(title), "Chinese title must be static HTML");
    assert.ok(containsChinese(description), "Chinese description must be static HTML");
    assert.ok(containsChinese(h1), "Chinese H1 must be static HTML");
  }
}

const imagePath = path.join(root, "assets/social/swen-chan-og.png");
assert.ok(existsSync(imagePath), "Generated Open Graph PNG must exist");
const image = readFileSync(imagePath);
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
assert.ok(image.subarray(0, 8).equals(pngSignature), "Open Graph asset must be a PNG");
assert.equal(image.readUInt32BE(16), 1200, "Open Graph image width must be 1200px");
assert.equal(image.readUInt32BE(20), 630, "Open Graph image height must be 630px");

const sitemapEntries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(
  (match) => match[1],
);
assert.equal(sitemapEntries.length, pages.length, "Sitemap must contain exactly two pages");
const sitemapUrls = sitemapEntries.map(
  (entry) => entry.match(/<loc>([^<]+)<\/loc>/)?.[1],
);
assert.deepEqual(
  [...sitemapUrls].sort(),
  pages.map((page) => page.url).sort(),
  "Sitemap URLs must match the localized pages exactly",
);

for (const entry of sitemapEntries) {
  assert.match(entry, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  for (const [language, expectedUrl] of expectedAlternates) {
    const pattern =
      "<xhtml:link\\s+rel=[\"']alternate[\"']\\s+hreflang=[\"']" +
      escapeRegExp(language) +
      "[\"']\\s+href=[\"']" +
      escapeRegExp(expectedUrl) +
      "[\"']\\s*/>";
    assert.match(entry, new RegExp(pattern));
  }
}

assert.match(
  robots,
  new RegExp("^Sitemap:\\s*" + escapeRegExp(rootUrl) + "sitemap\\.xml\\s*$", "m"),
);
const appFundesciMatch = app.match(/fundesciGithub:\s*["']([^"']+)["']/);
assert.equal(appFundesciMatch?.[1], fundesciGithubUrl);
const appTraderTrainerGithubMatch = app.match(/traderTrainerGithub:\s*["']([^"']+)["']/);
assert.equal(appTraderTrainerGithubMatch?.[1], traderTrainerGithubUrl);
const appTraderTrainerWebsiteEnMatch = app.match(/traderTrainerWebsiteEn:\s*["']([^"']+)["']/);
assert.equal(appTraderTrainerWebsiteEnMatch?.[1], traderTrainerWebsiteEnUrl);
const appTraderTrainerWebsiteZhMatch = app.match(/traderTrainerWebsiteZh:\s*["']([^"']+)["']/);
assert.equal(appTraderTrainerWebsiteZhMatch?.[1], traderTrainerWebsiteZhUrl);
const appXiangjiMatch = app.match(/xiangjiAward:\s*["']([^"']+)["']/);
assert.equal(appXiangjiMatch?.[1], xiangjiAwardUrl);
assert.match(app, /let activeProjectSlug = ["']trader-trainer["'];/);
assert.match(app, /key:\s*["']fullstack["']/);
assert.equal(
  [...app.matchAll(/domains:\s*\[["']fullstack["'],\s*["']web3["']\]/g)].length,
  4,
  "Xiangji and FunDeSci must be classified as Full Stack and Web3 in both languages",
);
assert.doesNotMatch(app, /if \(domain === ["']fullstack["']\)/);
assert.match(
  app,
  /applyExperienceDomain\(domain, \{ scrollToMatch: true \}\);\s*byId\(["']experience["']\)\?\.scrollIntoView/,
);
assert.match(app, /multi-asset historical market replay and trading simulator/);
assert.match(app, /多品种真实历史行情回放与交易模拟器/);
assert.match(app, /Co-Initiator & Tutor/);
assert.match(app, /联合发起人及导师/);
assert.equal(
  app.split(recentTechnicalOrg).length - 1,
  2,
  "Runtime copy must include the recent technical role in both languages",
);
assert.match(
  app,
  /document\.documentElement\.lang\.toLowerCase\(\)\.startsWith\(["']zh["']\)/,
);
assert.match(app, /lang === ["']zh["'] \? ["']zh-Hans["'] : ["']en["']/);
assert.doesNotMatch(app, /renderLanguage\(["']en["']\);/);
assert.match(app, /const projectAutoplayDelay = 3500;/);
assert.match(app, /new URL\(["']\.["'], document\.currentScript\?\.src/);
assert.doesNotMatch(app, /Shenzhen|深圳/, "Bilingual identity copy must stay location-neutral");

console.log(
  "SEO checks passed: localized canonicals, reciprocal hreflang, recent-role content, social cards, JSON-LD, assets, sitemap, and Trader Trainer project links.",
);
