import express from "express";
import type { Redis } from "@upstash/redis";
import { clientIp, getRedis, noStore, sanitizeNickname, withinLimit } from "../server/shared.ts";
import { roomsRouter } from "../server/rooms.ts";

//ENV VARS

const GITHUB_REPO = 'https://github.com/pals-community/Pals-Guess-The-Comic';

const ALLOWED_ACTIONS = new Set(["query", "parse"]);

const MAX_QUERY_LENGTH = 2000;

const TTL_MS = 5 * 60 * 1000;

const MAX_ENTRIES = 500;

const USER_AGENT = `bettermaker (${GITHUB_REPO})`;

const cache = new Map<string, { at: number; body: string }>();

const DEFAULT_BACKOFF_S = 30;

const blockedUntil = new Map<string, number>();

const BOARD_KEY = "leaderboard:all-time";

const BOARD_SIZE = 50;

const MAX_SCORE = 1000;

const SUBMIT_LIMIT = 5;

const SUBMIT_WINDOW_S = 600;

const UUID_LENGTH = 36;

const JSON_SIZE_LIMIT = '1kb';

const HOSTS: Record<string, string> = {
  dc: "dc.fandom.com",
  marvel: "marvel.fandom.com",
  imagecomics: "imagecomics.fandom.com",
};

//HELPERS

function sendRateLimited(res: express.Response, seconds: number) {
  res
    .set("Cache-Control", `public, s-maxage=${seconds}`)
    .set("Retry-After", String(seconds))
    .status(429)
    .json({ error: "rate_limited", retryAfter: seconds });
}

async function topEntries(db: Redis) {

  const rows = await db.zrange<(string | number)[]>(BOARD_KEY, 0, BOARD_SIZE - 1, {
    rev: true,
    withScores: true,
  });

  const entries: { id: string; nickname: string; score: number }[] = [];
  for (let i = 0; i < rows.length; i += 2) {
    const member = String(rows[i]);
    entries.push({
      id: member.slice(0, UUID_LENGTH),
      nickname: member.slice(UUID_LENGTH + 1),
      score: Number(rows[i + 1]),
    });
  }

  return entries;

}

//SERVER

const app = express();

app.use("/api/rooms", roomsRouter);

app.post("/api/discord/token", noStore, express.json({ limit: JSON_SIZE_LIMIT }), async (req, res) => {

  const clientId = process.env.DISCORD_CLIENT_ID ?? process.env.VITE_DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const code = req.body?.code;

  if (!clientId || !clientSecret) {
    res.sendStatus(503);
    return;
  }

  if (typeof code !== "string" || !code || code.length > 200) {
    res.sendStatus(400);
    return;
  }

  try {

    const upstream = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "authorization_code",
        code,
      }),
    });

    if (!upstream.ok) {
      res.sendStatus(upstream.status === 400 ? 400 : 502);
      return;
    }

    const { access_token } = await upstream.json();

    res.json({ access_token });

  } catch {

    res.sendStatus(502);

  }

});

app.get("/api/leaderboard", noStore, async (_req, res) => {
  const db = getRedis();
  if (!db) {
    res.sendStatus(503);
    return;
  }
  try {
    res.json({ entries: await topEntries(db) });
  } catch {
    res.sendStatus(502);
  }
});

app.post("/api/leaderboard", noStore, express.json({ limit: JSON_SIZE_LIMIT }), async (req, res) => {
  
  const db = getRedis();
  if (!db) {
    res.sendStatus(503);
    return;
  }

  const nickname = sanitizeNickname(req.body?.nickname);
  const score = req.body?.score;
  if (!nickname || !Number.isInteger(score) || score < 0 || score > MAX_SCORE) {
    res.sendStatus(400);
    return;
  }

  try {
    
    const rateKey = `leaderboard:rate:${clientIp(req)}`;
    if (!(await withinLimit(db, rateKey, SUBMIT_LIMIT, SUBMIT_WINDOW_S))) {
      res.set("Retry-After", String(SUBMIT_WINDOW_S)).sendStatus(429);
      return;
    }

    const id = crypto.randomUUID();
    const member = `${id}:${nickname}`; await db.zadd(BOARD_KEY, { score, member });
    const rank = await db.zrevrank(BOARD_KEY, member); await db.zremrangebyrank(BOARD_KEY, 0, -(BOARD_SIZE + 1));
    
    res.json({
      id,
      onBoard: rank !== null && rank < BOARD_SIZE,
      entries: await topEntries(db),
    });

  } catch {
    
    res.sendStatus(502);

  }

});

app.get("/wiki/:wiki/api.php", async (req, res) => {
  
  const host = HOSTS[req.params.wiki];
  if (!host) {
    res.sendStatus(404);
    return;
  }

  const { search, searchParams } = new URL(req.originalUrl, "http://localhost");
  
  const action = searchParams.get("action");
  if (search.length > MAX_QUERY_LENGTH || !action || !ALLOWED_ACTIONS.has(action)) {
    res.sendStatus(400);
    return;
  }

  const key = `${host}${search}`;
  const hit = cache.get(key);
  
  res.type("json")
  .set("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
  
  if (hit && Date.now() - hit.at < TTL_MS) {
    cache.delete(key);
    cache.set(key, hit);
    res.send(hit.body);
    return;
  }

  const blocked = blockedUntil.get(host) ?? 0;
  if (Date.now() < blocked) {
    sendRateLimited(res, Math.ceil((blocked - Date.now()) / 1000));
    return;
  }

  try {
    
    const upstream = await fetch(`https://${host}/api.php${search}`, {
      headers: { "User-Agent": USER_AGENT },
    });
    
    const body = await upstream.text();
    
    if (upstream.status === 429) {
      const retryAfter = Number(upstream.headers.get("Retry-After")) || DEFAULT_BACKOFF_S;
      blockedUntil.set(host, Date.now() + retryAfter * 1000);
      sendRateLimited(res, retryAfter);
      return;
    }
    
    if (!upstream.ok) {
      res.set("Cache-Control", "no-store");
      res.status(upstream.status).send(body);
      return;
    }
    
    if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value!);
    cache.set(key, { at: Date.now(), body });
    res.send(body);

  } catch {

    res.set("Cache-Control", "no-store");
    res.sendStatus(502);

  }

});

export default app;
