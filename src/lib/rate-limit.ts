import "server-only";
import { createHmac } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;
const dailyCap = Math.max(1, Number(process.env.CHAT_DAILY_CAP) || 200);

function createLimits() {
  if (!url || !token) return null;
  const redis = new Redis({ url, token });
  const limit = (prefix: string, max: number, window: "1 m" | "1 d") =>
    new Ratelimit({
      redis,
      prefix: `audit:${prefix}`,
      limiter: Ratelimit.fixedWindow(max, window),
      timeout: 0,
    });
  return {
    minute: limit("minute", 5, "1 m"),
    day: limit("day", 30, "1 d"),
    site: limit("site", dailyCap, "1 d"),
  };
}
const limits = createLimits();

// Local fallback only. Vercel instances do not share memory, so it is never used there.
const local = new Map<string, number[]>();
function localLimit(key: string) {
  const now = Date.now();
  const recent = (local.get(key) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 5) return false;
  local.set(key, [...recent, now]);
  return true;
}

export const rateLimitReady = Boolean(limits) || !process.env.VERCEL;

/** Returns true if the request may go ahead. Throws if the store cannot be reached. */
export async function allowRequest(ip: string) {
  if (!limits) return localLimit(ip);
  // Only a keyed hash of the address is stored, and it expires with the window.
  const visitor = createHmac("sha256", token!)
    .update(ip)
    .digest("hex")
    .slice(0, 32);
  if (!(await limits.minute.limit(visitor)).success) return false;
  if (!(await limits.day.limit(visitor)).success) return false;
  return (await limits.site.limit("all")).success;
}
