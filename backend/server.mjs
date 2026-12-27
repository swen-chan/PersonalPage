import { randomBytes } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { extname, isAbsolute, join, relative, resolve } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { createApi } from "./api.mjs";
import { openStore } from "./store.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const types = {
  ".css": "text/css", ".html": "text/html", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4",
  ".txt": "text/plain", ".xml": "application/xml",
};
const publicFile = /^(?:(?:zh\/)?(?:communications\/)?index\.html|styles\.css|app\.js|analytics\.js|admin\/(?:index\.html|admin\.css|admin\.js)|communications\/(?:navigation\.js|communications\.css|icons\.svg|megaphone\.webp)|favicon\.(?:svg|png)|apple-touch-icon\.png|assets\/[\w-]+\/[\w.-]+|robots\.txt|sitemap\.xml)$/;

function end(response, status) {
  response.writeHead(status).end();
}

// The development server only exposes site assets, never the database, repo or config files.
async function localSite({ pathname, search }, response) {
  if (["/zh", "/communications", "/zh/communications", "/admin"].includes(pathname)) {
    response.writeHead(308, { Location: pathname + "/" + search }).end();
    return;
  }
  const name = pathname.slice(1) + (pathname.endsWith("/") ? "index.html" : "");
  if (name === "analytics-config.js") {
    response.writeHead(200, { "Content-Type": "text/javascript", "Cache-Control": "no-store" });
    response.end('window.SWEN_ANALYTICS = { api: "/api/analytics" };');
    return;
  }
  const mime = types[extname(name)];
  if (!publicFile.test(name) || !mime) return end(response, 404);
  const path = join(root, name);
  const info = await stat(path).catch(() => null);
  if (!info?.isFile()) return end(response, 404);
  response.writeHead(200, { "Content-Type": mime, "Content-Length": info.size, "Cache-Control": "no-cache" });
  await pipeline(createReadStream(path), response);
}

export function createHandler({ store, origins, password, secure }) {
  const api = createApi({ store, origins, password, secure });
  return async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    try {
      if (!secure && !origins.includes("http://" + req.headers.host)) return end(res, 403);
      if (!req.url.startsWith("/") || req.url.startsWith("//")) return end(res, 400);
      const url = new URL(req.url, origins[0]);
      if (!url.pathname.startsWith("/api/analytics/")) {
        if (!secure && ["GET", "HEAD"].includes(req.method)) return await localSite(url, res);
        return end(res, 404);
      }
      if (!["GET", "POST", "OPTIONS"].includes(req.method)) return end(res, 405);
      const chunks = [];
      let length = 0;
      for await (const chunk of req) {
        length += chunk.length;
        if (length > 8192) return end(res, 413);
        chunks.push(chunk);
      }
      const request = new Request(url, {
        method: req.method, headers: req.headers,
        body: req.method === "POST" ? Buffer.concat(chunks) : undefined,
      });
      const result = await api(request);
      res.writeHead(result.status, Object.fromEntries(result.headers));
      res.end(Buffer.from(await result.arrayBuffer()));
    } catch (error) {
      if (res.headersSent) return res.destroy();
      console.error("Analytics request failed:", error.name);
      end(res, 500);
    }
  };
}

async function start() {
  const env = process.env;
  const secure = env.NODE_ENV === "production" || Boolean(env.ANALYTICS_ORIGIN);
  const port = Number(env.PORT || 8080);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid port");
  const host = secure ? (env.HOST || "127.0.0.1") : "127.0.0.1";
  const origins = secure ? [env.ANALYTICS_ORIGIN] : ["http://127.0.0.1:" + port, "http://localhost:" + port];
  if (secure && (!origins[0]?.startsWith("https://") || new URL(origins[0]).origin !== origins[0]))
    throw new Error("Set ANALYTICS_ORIGIN to the exact public HTTPS site origin without a trailing slash");
  const password = env.ANALYTICS_ADMIN_PASSWORD || (!secure && randomBytes(18).toString("base64url"));
  if (!password || password.length < 16 || password.length > 256) throw new Error("Provide a 16–256 character admin password");
  const directory = resolve(env.ANALYTICS_DATA_DIR || join(homedir(), ".local/state/swenchan", secure ? "live" : "dev"));
  const rel = relative(root, directory);
  if (!rel.startsWith("../") && !isAbsolute(rel)) throw new Error("Keep ANALYTICS_DATA_DIR outside the public site");
  process.umask(0o077);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const store = await openStore(join(directory, "analytics.duckdb"));
  const server = createServer({ requestTimeout: 15000, headersTimeout: 10000 },
    createHandler({ store, origins, password, secure }));
  server.once("error", async error => {
    console.error(error.message);
    await store.close();
    process.exitCode = 1;
  });
  server.listen(port, host, () => {
    if (secure) return console.log("Analytics API listening on " + host + ":" + port);
    console.log("本地站点 " + origins[0] + "/  ·  数据后台 " + origins[0] + "/admin/");
    if (!env.ANALYTICS_ADMIN_PASSWORD) console.log("本次启动的本地管理密码 " + password);
  });
  const stop = () => server.close(() => store.close());
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  start().catch(error => { console.error(error.message); process.exitCode = 1; });
}
