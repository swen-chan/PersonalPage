import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { summarize, validBatch } from "./report.mjs";

const hash = input => createHash("sha256").update(input).digest();
const maxAge = 8 * 3600;

// Single administrator, server-side sessions. No read capability is shipped with the tracker.
export function createApi({ store, origins, password, passwordHash, cloudSessions, secure = true, clock = Date.now }) {
  if (!passwordHash && (typeof password !== "string" || password.length < 16 || password.length > 256))
    throw new Error("ANALYTICS_ADMIN_PASSWORD must have 16–256 characters");
  if (passwordHash && !/^[0-9a-f]{64}$/.test(passwordHash)) throw new Error("Invalid admin verifier");
  const secret = passwordHash ? Buffer.from(passwordHash, "hex") : hash(password);
  const sessions = new Map();
  const cookie = secure ? "__Host-swen_session" : "swen_session";
  const cookieValue = token => cookie + "=" + token + "; Path=/; HttpOnly; SameSite=Strict; Max-Age="
    + (token ? maxAge : 0) + (secure ? "; Secure" : "");

  // Per-process budgets. Never retain a source address or rely on untrusted proxy headers.
  let minute = 0, logins = 0, batches = 0;
  return async function api(request) {
    const { pathname, searchParams } = new URL(request.url);
    const origin = request.headers.get("origin");
    const headers = new Headers({
      "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", Vary: "Origin",
    });
    const reply = (status, data) => data
      ? Response.json(data, { status, headers }) : new Response(null, { status, headers });
    if ((origin || request.method !== "GET") && !origins.includes(origin)) return reply(403);
    if (origin) {
      headers.set("Access-Control-Allow-Origin", origin);
      if (!cloudSessions) headers.set("Access-Control-Allow-Credentials", "true");
    }
    if (request.method === "OPTIONS") {
      headers.set("Access-Control-Allow-Methods", "GET, POST");
      headers.set("Access-Control-Allow-Headers", cloudSessions ? "Content-Type, Authorization" : "Content-Type");
      return reply(204);
    }
    const now = clock();
    const currentMinute = Math.floor(now / 60000);
    if (minute !== currentMinute) {
      minute = currentMinute;
      logins = batches = 0;
    }
    if (pathname === "/api/analytics/collect" && request.method === "POST") {
      if (++batches > 1200) return reply(429);
      if (!/^text\/plain(?:;|$)/i.test(request.headers.get("content-type") || "")) return reply(415);
      if (request.headers.get("sec-gpc") === "1" || request.headers.get("dnt") === "1"
          || /bot\b|crawler|spider|slurp|preview|headlesschrome/i.test(request.headers.get("user-agent") || "")) return reply(204);
      const batch = await request.json().catch(() => null);
      if (!validBatch(batch)) return reply(400);
      await store.add(batch, new Date(now));
      return reply(204);
    }
    for (const [id, expiry] of sessions) if (expiry <= now) sessions.delete(id);
    const token = cloudSessions
      ? /^Bearer ([0-9a-f]{64})$/.exec(request.headers.get("authorization") || "")?.[1]
      : (request.headers.get("cookie") || "").split(/;\s*/)
        .find(part => part.startsWith(cookie + "="))?.slice(cookie.length + 1);
    const sessionKey = cloudSessions && token ? hash(token).toString("hex") : null;
    if (pathname === "/api/analytics/login" && request.method === "POST") {
      if (++logins > 10) return reply(429);
      if (!/^application\/json(?:;|$)/i.test(request.headers.get("content-type") || "")) return reply(415);
      const input = await request.json().catch(() => null);
      if (typeof input?.password !== "string" || !timingSafeEqual(hash(input.password), secret)) return reply(401);
      if (cloudSessions) {
        // The gateway can log function results. Never return a bearer token in a result.
        if (typeof input.token !== "string" || !/^[0-9a-f]{64}$/.test(input.token)) return reply(400);
        await cloudSessions.issue(hash(input.token).toString("hex"), now + maxAge * 1000, now);
        return reply(204);
      }
      const id = randomBytes(32).toString("hex");
      sessions.delete(token);
      if (sessions.size >= 16) sessions.delete(sessions.keys().next().value);
      sessions.set(id, now + maxAge * 1000);
      headers.set("Set-Cookie", cookieValue(id));
      return reply(204);
    }
    if (pathname === "/api/analytics/logout" && request.method === "POST") {
      if (cloudSessions) {
        if (sessionKey) await cloudSessions.revoke(sessionKey);
        return reply(204);
      }
      sessions.delete(token);
      headers.set("Set-Cookie", cookieValue(""));
      return reply(204);
    }
    if (pathname === "/api/analytics/report" && request.method === "GET") {
      if (cloudSessions ? !sessionKey || !await cloudSessions.valid(sessionKey, now) : !sessions.has(token)) return reply(401);
      const days = Number(searchParams.get("days") ?? "7");
      if (![1, 7, 30, 90].includes(days)) return reply(400);
      const result = await store.report(days, new Date(now));
      return reply(200, { ...summarize(result, days), updated: now });
    }
    return reply(404);
  };
}
