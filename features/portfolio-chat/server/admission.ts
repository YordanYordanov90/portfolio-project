import "server-only";
import { createHmac, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import type { Admission, UsageStore } from "./usage";

const policy = {
  requests: 5,
  windowMs: 60_000,
  dailyMicroUsd: 1_000_000,
  dayMs: 86_400_000,
};

export async function identifyVisitor(request: Request) {
  const secret = process.env.CHAT_IDENTITY_SECRET;
  const ip = request.headers.get("x-forwarded-for");
  if (process.env.VERCEL !== "1" || !secret || secret.length < 32 || !ip || !isIP(ip)) return null;
  const normalized = isIP(ip) === 6 ? new URL("http://[" + ip + "]").hostname : ip;
  return createHmac("sha256", secret).update(normalized).digest("hex");
}

// Use Redis time for every instance. Zero means admitted, otherwise return the reset timestamp.
const clock = `
local time = redis.call("TIME")
local now = time[1] * 1000 + math.floor(time[2] / 1000)
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local period = tonumber(ARGV[2])
`;

const rateScript = clock + `
redis.call("ZREMRANGEBYSCORE", key, "-inf", now - period)
if redis.call("ZCARD", key) >= limit then
  local oldest = redis.call("ZRANGE", key, 0, 0, "WITHSCORES")
  return tonumber(oldest[2]) + period
end
redis.call("ZADD", key, now, ARGV[3])
redis.call("PEXPIRE", key, period)
return 0
`;

const dailyScript = clock + `
local reset = now - (now % period) + period
local used = tonumber(redis.call("GET", key) or "0")
local amount = tonumber(ARGV[3])
if used < 0 or used ~= math.floor(used) then return -1 end
if used + amount > limit then return reset end
redis.call("SET", key, used + amount, "PXAT", reset)
return 0
`;

type TestScope = { id: string; windowMs: number; dayMs: number };

export function createUsageStore(test?: TestScope): UsageStore {
  const prefix = test ? "portfolio:chat:test:" + test.id : "portfolio:chat";
  const windowMs = test?.windowMs ?? policy.windowMs;
  const dayMs = test?.dayMs ?? policy.dayMs;

  async function admit(script: string, key: string, limit: number, period: number,
    value: string | number, signal: AbortSignal): Promise<Admission> {
    const url = new URL(process.env.UPSTASH_REDIS_REST_URL ?? "");
    const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
    if (!token || url.protocol !== "https:" || !url.hostname.endsWith(".upstash.io") ||
        url.pathname !== "/" || url.search || url.hash) throw new Error("Invalid Redis configuration");

    const response = await fetch(url, {
      method: "POST",
      headers: { authorization: "Bearer " + token, "content-type": "application/json" },
      redirect: "error", cache: "no-store", signal,
      body: JSON.stringify(["EVAL", script, 1, prefix + key, limit, period, value]),
    });
    if (!response.ok) throw new Error("Redis unavailable");
    const reply = await response.json();
    if (!reply || "error" in reply || !Number.isSafeInteger(reply.result) || reply.result < 0) {
      throw new Error("Invalid admission result");
    }
    return reply.result === 0 ? { allowed: true } : { allowed: false, resetAtMs: reply.result };
  }

  return {
    checkRate(identity, signal) {
      if (!/^[a-f0-9]{64}$/.test(identity)) throw new Error("Invalid visitor identity");
      return admit(rateScript, ":rate:" + identity, policy.requests, windowMs, randomUUID(), signal);
    },
    reserveDaily(units, signal) {
      if (!Number.isSafeInteger(units) || units <= 0) throw new Error("Invalid reservation");
      return admit(dailyScript, ":daily", policy.dailyMicroUsd, dayMs, units, signal);
    },
  };
}
