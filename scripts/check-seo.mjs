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

const locales = [
  {
    home: rootUrl,
    lang: "en",
    appLanguage: "en",
    schoolRole: "Co-Initiator & Teaching Assistant",
    ogLocale: "en_US",
    socialImageAlt:
      "Swen Chan — founder and product and technology builder across AI products, developer tools, and embedded systems.",
  },
  {
    home: zhUrl,
    lang: "zh-Hans",
    appLanguage: "zh",
    schoolRole: "联合发起人兼助教",
    ogLocale: "zh_CN",
    socialImageAlt:
      "Swen Chan — 专注 AI 产品、开发者工具与嵌入式系统的创业者及产品技术建设者。",
  },
];

function localizedPages(route, check, emailCount = 2) {
  const alternates = new Map([
    ["en", rootUrl + route],
    ["zh-Hans", zhUrl + route],
    ["x-default", rootUrl + route],
  ]);
  return locales.map((locale) => ({
    ...locale,
    check,
    emailCount,
    alternates,
    url: locale.home + route,
    file: new URL(locale.home + route).pathname.slice(1) + "index.html",
  }));
}

const pages = [
  ...localizedPages("", assertHomepage),
  ...localizedPages("communications/", assertCommunications),
  ...localizedPages("developer-education/", assertDeveloperEducation, 1),
];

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

function assertAlternateSet(html, page) {
  const links = getTags(html, "link").filter(
    (tag) => getAttribute(tag, "rel") === "alternate",
  );
  assert.equal(links.length, page.alternates.size, page.file + " alternate count");

  for (const [language, expectedUrl] of page.alternates) {
    const matches = links.filter(
      (tag) => getAttribute(tag, "hreflang") === language,
    );
    assert.equal(
      matches.length,
      1,
      page.file + " must define one " + language + " alternate",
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

  for (const { appLanguage: language, lang } of locales) {
    const matches = links.filter(
      (tag) => getAttribute(tag, "data-lang-toggle") === language,
    );
    assert.equal(matches.length, 1, page.file + " language link: " + language);
    assert.equal(new URL(getAttribute(matches[0], "href"), page.url).href, page.alternates.get(lang));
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
  assertAlternateSet(html, page);
  assertLanguageLinks(html, page);
  const emailLinks = getTags(html, "a")
    .map((tag) => getAttribute(tag, "href"))
    .filter((href) => href?.startsWith("mailto:"));
  assert.deepEqual(emailLinks, Array(page.emailCount).fill("mailto:" + contactEmail), page.file + " contact links");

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
  const person = graph.find((item) => item["@type"] === "Person");
  assert.ok(person, page.file + " JSON-LD must describe a Person");
  assert.equal(person["@id"], personId);
  assert.equal(person.url, rootUrl);
  assert.equal(person.name, "Swen Chan");

  assert.doesNotMatch(html, /Shenzhen|深圳/, page.file + " must stay location-neutral");
  assert.ok(
    html.includes(page.schoolRole.replace("&", "&amp;")),
    page.file + " must show the current AI × Web3 School role",
  );
  assertLocalReferencesExist(html, page);

  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "";
  const description = getMeta(html, "name", "description") ?? "";
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "";
  for (const [label, value] of Object.entries({
    title,
    description,
    h1,
    "og:title": getMeta(html, "property", "og:title"),
    "og:description": getMeta(html, "property", "og:description"),
    "twitter:title": getMeta(html, "name", "twitter:title"),
    "twitter:description": getMeta(html, "name", "twitter:description"),
  })) {
    assert.ok(value?.trim(), page.file + " must have a static " + label);
    if (page.lang === "zh-Hans") {
      assert.match(value, /[\u3400-\u9fff]/u, page.file + " must have a Chinese " + label);
    }
  }

  page.check(html, page, graph, { title, description, h1 });
}

function assertHomepage(html, page, graph) {
  assert.ok(html.includes(" · " + contactEmail + "</a>"), page.file + " visible email");
  assert.equal(getMeta(html, "property", "og:type"), "profile");
  const profilePage = graph.find((item) => item["@type"] === "ProfilePage");
  assert.ok(profilePage, page.file + " JSON-LD must describe a ProfilePage");
  assert.equal(profilePage["@id"], page.url + "#profile-page");
  assert.equal(profilePage.url, page.url);
  assert.equal(profilePage.inLanguage, page.lang);
  assert.equal(profilePage.mainEntity?.["@id"], personId);
  const mainNav = html.match(/<nav\b[^>]*class="site-nav"[^>]*>([\s\S]*?)<\/nav>/i)?.[1] ?? "";
  const communicationsLink = getTags(mainNav, "a").find(
    (tag) => getAttribute(tag, "id") === "navCommunications",
  );
  assert.equal(
    getAttribute(communicationsLink ?? "", "href"),
    "communications/",
    page.file + " primary navigation must link to the localized communications page",
  );
  assert.ok(
    getTags(html, "a").some((tag) =>
      getAttribute(tag, "class") === "communications-link" &&
      getAttribute(tag, "href") === "communications/"
    ),
    page.file + " must keep the communications link in Selected Work",
  );
  const workLinks = html.match(/class="project-tools"[^>]*>([\s\S]*?)\bid="projectStageNav"/)?.[1] ?? "";
  const workHrefs = getTags(workLinks, "a").map((tag) => getAttribute(tag, "href"));
  for (const href of ["communications/", "developer-education/"]) {
    assert.ok(workHrefs.includes(href), page.file + " static Selected Work link: " + href);
  }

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
  const domainLabels = [...html.matchAll(/class="constellation-btn-label">([^<]+)</g)]
    .map((match) => match[1]);
  assert.deepEqual(
    domainLabels,
    page.lang === "zh-Hans"
      ? ["全栈开发", "Web3", "嵌入式系统", "金融与财务"]
      : ["FULL STACK", "WEB3", "EMBEDDED", "FINANCE"],
    page.file + " must display all four domain labels in the page language",
  );
  if (page.lang === "zh-Hans") {
    assert.match(html, /多品种真实历史行情回放与交易模拟器/);
  } else {
    assert.match(html, /multi-asset historical market replay and trading simulator/);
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
}

function assertCollection(html, page, graph, fragment) {
  assert.equal(getMeta(html, "property", "og:type"), "website");
  const collection = graph.find((item) => item["@type"] === "CollectionPage");
  assert.ok(collection, page.file + " JSON-LD must describe a CollectionPage");
  assert.equal(collection["@id"], page.url + fragment);
  assert.equal(collection.url, page.url);
  assert.equal(collection.inLanguage, page.lang);
  assert.ok(collection.name?.trim(), page.file + " collection name");
  assert.equal(collection.author?.["@id"], personId);
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc=["'][^"']*\bapp\.js\b/i);
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? "";
  assert.ok(body.replace(/<[^>]+>/g, "").includes(contactEmail), page.file + " visible email");
  const links = getTags(html, "a").map((tag) => getAttribute(tag, "href"));
  assert.ok(links.includes("../"), page.file + " must link back to the localized homepage");
  return { body, links, collection };
}

function assertCommunications(html, page, graph) {
  const { body, links } = assertCollection(html, page, graph, "#communications");
  const outcomes = body.match(/<ul class="outcomes"[^>]*>([\s\S]*?)<\/ul>/)?.[1] ?? "";
  assert.match(
    outcomes.replace(/<[^>]+>/g, ""),
    page.lang === "zh-Hans" ? /2,000\+次 HTTP 请求/ : /2,000\+HTTP requests/,
    page.file + " must count launch-day HTTP requests separately from practice sessions",
  );
  assert.ok(links.includes(traderTrainerGithubUrl), page.file + " Trader Trainer repository");
  assert.ok(
    ["https://tradertrainer.app/", "https://tradertrain.vercel.app/"].some((base) =>
      links.includes(base + page.appLanguage),
    ),
    page.file + " must link to the localized simulator",
  );
  for (const id of ["trader-trainer", "school", "virtuals", "hermes", "writing", "contact"]) {
    const pattern = new RegExp(`\\sid=["']${id}["']`, "g");
    assert.equal(html.match(pattern)?.length, 1, page.file + " anchor #" + id);
  }
}

function assertDeveloperEducation(html, page, graph, { title, description, h1 }) {
  const { body, links, collection } = assertCollection(html, page, graph, "#developer-education");
  const heading = page.lang === "zh-Hans" ? "开发者教育" : "Developer Education";
  assert.equal(h1.replace(/<[^>]+>/g, "").trim().replace(/\s+/g, " "), heading, page.file + " heading");
  assert.equal(title, heading + " | Swen Chan", page.file + " title");
  assert.equal(getMeta(html, "property", "og:title"), title);
  assert.equal(getMeta(html, "name", "twitter:title"), title);
  assert.equal(getMeta(html, "property", "og:description"), description);
  assert.equal(getMeta(html, "name", "twitter:description"), description);
  assert.equal(getMeta(html, "property", "og:locale:alternate"),
    locales.find((locale) => locale.lang !== page.lang).ogLocale);
  assert.equal(collection.name, title);
  assert.equal(collection.description, description);
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc=["'][^"']*\banalytics(?:-config)?\.js\b/i);

  const sections = ["hermes", "school", "fee-lab", "virtuals", "workshop", "contact"];
  const ids = [...body.matchAll(/\sid=["']([^"']+)["']/g)].map((match) => match[1]);
  assert.deepEqual(ids.filter((id) => sections.includes(id)), sections, page.file + " section order");
  const headingLinks = [...body.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)]
    .flatMap(([, content]) => getTags(content, "a"))
    .map((tag) => getAttribute(tag, "href"));
  for (const id of sections) {
    assert.ok(headingLinks.includes("#" + id), page.file + " section permalink #" + id);
  }

  const hermes = "https://github.com/swen-chan/hermes-demo/blob/main/";
  const school = "https://github.com/IntensiveCoLearning/AI-Web3-School";
  const tutor = "https://github.com/EIP-Playground/EIP-Playground/blob/" +
    "67e25b2980855bf3f1c87108bc5e2b83bee33933/spoon-core/spoon_ai/tutor/service.py";
  const roadmap = (page.lang === "zh-Hans" ? "../../" : "../") +
    "assets/projects/school-roadmap-" + page.appLanguage + ".webp";
  for (const href of [
    hermes + "01-talk-outline.md",
    hermes + "02-slides.md",
    hermes + "03-hermes-guide.md",
    hermes + "03-hermes-guide.md#1-前置条件选一条路径",
    hermes + "03-hermes-guide.md#2-安装-hermes",
    "https://x.com/SwenChan/status/2058267141707854223",
    "https://x.com/SwenChan/status/2057349592296075285",
    "https://x.com/SwenChan/status/2058272289041609186",
    school + "/blob/main/notes/swen-chan.md",
    school + "#statistics",
    "https://aiweb3.school/en/",
    "https://aiweb3.school/",
    roadmap,
    tutor + "#L294-L338",
    tutor + "#L706-L726",
    "../communications/#virtuals",
    "https://github.com/swen-chan",
    "https://www.linkedin.com/in/swenchan",
  ]) {
    assert.ok(links.includes(href), page.file + " missing link: " + href);
  }
  const image = getTags(body, "img").find((tag) => getAttribute(tag, "src") === roadmap);
  assert.ok(image && getAttribute(image, "alt")?.trim(), page.file + " localized roadmap with alt text");
  assert.equal(getAttribute(image, "width"), "2190");
  assert.equal(getAttribute(image, "height"), "3366");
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
assert.equal(sitemapEntries.length, pages.length, "Sitemap must contain exactly " + pages.length + " pages");
const sitemapUrls = sitemapEntries.map(
  (entry) => entry.match(/<loc>([^<]+)<\/loc>/)?.[1],
);
assert.deepEqual(
  [...sitemapUrls].sort(),
  pages.map((page) => page.url).sort(),
  "Sitemap URLs must match the localized pages exactly",
);

for (const [index, entry] of sitemapEntries.entries()) {
  const page = pages.find((item) => item.url === sitemapUrls[index]);
  assert.match(entry, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  assert.equal(getTags(entry, "xhtml:link").length, page.alternates.size, page.file + " sitemap alternates");
  for (const [language, expectedUrl] of page.alternates) {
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
for (const { schoolRole } of locales) {
  assert.ok(app.includes("AI × Web3 School · " + schoolRole), "Runtime School role: " + schoolRole);
}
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
  "SEO checks passed for " + pages.length + " pages: bilingual home, communications and developer education, canonicals, hreflang, roles, social cards, JSON-LD, assets, sitemap and project links.",
);
