import { createApi } from "./api.mjs";
import { cloudStore } from "./cloud-store.mjs";

const publicOrigin = "https://swenchan.me";
const prefix = "/api/swen-stats";
const forwarded = new Set(["authorization", "content-type", "origin", "user-agent", "dnt", "sec-gpc"]);

// Multiple cloud instances can serve the same session. Store a digest, never the browser token.
function sessionStore(db) {
  const collection = db.collection("swen_site_metrics");
  return {
    async issue(key, expiresAt, now) {
      await collection.where({ expiresAt: db.command.lte(now) }).remove();
      const result = await collection.doc("auth_" + key).set({ expiresAt });
      if (result.code) throw new Error("Session creation failed");
    },
    async valid(key, now) {
      // Use a list query so a revoked or unknown id yields an empty result.
      const id = "auth_" + key;
      const result = await collection.where({ _id: db.command.in([id]) }).limit(1).get();
      if (result.code || !Array.isArray(result.data)) throw new Error("Session lookup failed");
      const session = result.data[0];
      return session?._id === id && session.expiresAt > now;
    },
    async revoke(key) {
      const result = await collection.where({ _id: db.command.in(["auth_" + key]) }).remove();
      if (result.code) throw new Error("Session revocation failed");
    },
  };
}

export function makeGateway(db, passwordHash) {
  const sessions = sessionStore(db);
  const endpoint = scope => createApi({
    store: cloudStore(db, scope), origins: [publicOrigin], passwordHash, cloudSessions: sessions,
  });
  // Smoke tests use the same HTTP routes and persistence path, with separate daily totals.
  const live = endpoint("live"), check = endpoint("check");
  return async function handle(event) {
    const failure = statusCode => ({
      statusCode, isBase64Encoded: false, headers: { "Cache-Control": "no-store" }, body: "",
    });
    try {
      const method = event.httpMethod;
      const path = event.path || "";
      const route = path.startsWith(prefix + "/") ? path.slice(prefix.length) : path;
      if (!["/collect", "/report", "/login", "/logout"].includes(route)) return failure(404);
      if (!["OPTIONS", "GET", "POST"].includes(method)) return failure(405);
      const headers = new Headers();
      for (const [key, value] of Object.entries(event.headers || {})) {
        if (forwarded.has(key.toLowerCase()) && typeof value === "string") headers.set(key, value);
      }
      const url = new URL("/api/analytics" + route, publicOrigin);
      const days = event.queryStringParameters?.days;
      if (days != null) url.searchParams.set("days", String(days));
      let body;
      if (method === "POST") {
        body = event.body || "";
        if (typeof body !== "string" || body.length > 12000) return failure(413);
        if (event.isBase64Encoded) body = Buffer.from(body, "base64").toString("utf8");
        if (Buffer.byteLength(body) > 8192) return failure(413);
      }
      const dispatch = headers.get("user-agent")?.includes("Swen-SiteCheck/1.0") ? check : live;
      const result = await dispatch(new Request(url, { method, headers, body }));
      return {
        isBase64Encoded: false, statusCode: result.status,
        headers: Object.fromEntries(result.headers), body: await result.text(),
      };
    } catch {
      // Avoid exposing gateway headers, request data or database errors.
      return failure(500);
    }
  };
}
