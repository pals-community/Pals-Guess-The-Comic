import type express from "express";
import { Redis } from "@upstash/redis";

//CONSTANTS

const NICKNAME_MAX_LENGTH = 16;

const INCR_WITH_TTL = `
local hits = redis.call('incr', KEYS[1])
if hits == 1 then redis.call('expire', KEYS[1], ARGV[1]) end
return hits`;

let redis: Redis | null | undefined;

//HELPERS

export function getRedis(): Redis | null {
  if (redis === undefined) {
    const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
    redis = url && token ? new Redis({ url, token }) : null;
  }; return redis;
}

export function sanitizeNickname(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
  .replace(/[^\p{L}\p{N} _.-]/gu, "")
  .replace(/\s+/g, " ")
  .trim()
  .slice(0, NICKNAME_MAX_LENGTH);
}

export function noStore(
  _req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  res.set("Cache-Control", "no-store");
  next();
}

export function clientIp(req: express.Request) {
  return String(req.headers["x-forwarded-for"] ?? req.socket.remoteAddress ?? "unknown")
  .split(",")[0]
  .trim();
}

export async function withinLimit(
  db: Redis,
  key: string,
  limit: number,
  windowS: number
) {
  const hits = await db.eval<[number], number>(INCR_WITH_TTL, [key], [windowS]);
  return hits <= limit;
}
