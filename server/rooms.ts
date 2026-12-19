import express from "express";
import type { Redis } from "@upstash/redis";
import { clientIp, getRedis, noStore, sanitizeNickname, withinLimit } from "./shared.ts";
import {
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  ROOM_FRAGMENTS,
  ROOM_GONE_MS,
  ROOM_GUESS_MAX_LENGTH,
  ROOM_HEARTBEAT_MS,
  ROOM_MAX_PLAYERS,
  ROOM_ROUND_CHOICES,
  ROOM_DEFAULT_ROUND_SECS,
  isRoomCode,
  isRoundSecs,
  isYearRange,
  TIER_SERIES,
  TIER_TITLE,
  TIER_VOLUME,
  revealedCount,
  tierPoints,
  type IRoomCoverPost,
  type IRoomFeedEntry,
  type IRoomPlayer,
  type IRoomReveal,
  type IRoomRound,
  type IRoomState,
} from "../src/domain/multiplayer.ts";
import { COVER_MIN_YEAR } from "../src/domain/constants.ts";

//CONSTANTS

const TTL_S = 2 * 60 * 60;

const FEED_SIZE = 30;

const GUESS_GAP_MS = 400;

const CREATE_LIMIT = 10;

const JOIN_LIMIT = 40;

const LIMIT_WINDOW_S = 600;

const CODE_ATTEMPTS = 5;

const ACTIVITY_ID = /^[\w.-]{1,100}$/;

const ACTIVITY_ATTEMPTS = 2;

const ACTIVITY_WAIT_MS = 300;

const ACTIVITY_WAIT_TRIES = 6;

const ROUND_KEYS = /^(cover|start|end|win|adv|tier|score|gain|g):/;

const COVER_TEXT_MAX_LENGTH = 500;

const JSON_SIZE_LIMIT = "4kb";

const CREATE_ROOM = `
if redis.call('hsetnx', KEYS[1], 'status', 'lobby') == 0 then return 0 end
redis.call('hset', KEYS[1], 'rounds', ARGV[2], 'cur', 0)
redis.call('expire', KEYS[1], ARGV[1])
return 1`;

//TYPES

type Hash = Record<string, unknown>;

interface IStoredPlayer {
  nickname: string;
  joinedAt: number;
}

interface IStoredWin {
  pid: string;
  at: number;
  points: number;
}

interface IStoredGuess {
  pid: string;
  nickname: string;
  text: string;
}

interface ILoaded {
  db: Redis;
  code: string;
  h: Hash;
  pid: string;
  now: number;
}

interface IClaims {
  series: boolean;
  volume: boolean;
  title: boolean;
}

//KEYS

function roomKey(code: string) {
  return `room:${code}`;
}

function activityKey(id: string) {
  return `activity:${id}`;
}

function randomCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(ROOM_CODE_LENGTH));
  return Array.from(bytes, (b) => {
    return ROOM_CODE_ALPHABET[b % ROOM_CODE_ALPHABET.length];
  }).join("");
}

function newPlayerId() {
  return `p${crypto.randomUUID().slice(0, 7)}`;
}

//ROOM READERS

async function readRoom(
  db: Redis,
  code: string
) {
  const h = (await db.hgetall(roomKey(code))) as Hash | null;
  return h?.status ? h : null;
}

function playersOf(h: Hash) {
  return Object.keys(h)
  .filter((k) => {
    return k.startsWith("p:");
  })
  .map((k) => {
    return { id: k.slice(2), ...(h[k] as IStoredPlayer) };
  });
}

function seenAt(
  h: Hash,
  pid: string
) {
  return Number(h[`seen:${pid}`] ?? 0);
}

function isAlive(
  h: Hash,
  pid: string,
  now: number
) {
  return now - seenAt(h, pid) <= ROOM_GONE_MS;
}

function alivePlayers(
  h: Hash,
  now: number
) {
  return playersOf(h).filter((p) => {
    return isAlive(h, p.id, now);
  });
}

function isFull(
  h: Hash,
  now: number
) {
  return alivePlayers(h, now).length >= ROOM_MAX_PLAYERS;
}

function byJoinOrder(
  a: IStoredPlayer,
  b: IStoredPlayer
) {
  return a.joinedAt - b.joinedAt;
}

function roundOf(h: Hash) {
  return Number(h.cur ?? 0);
}

function roundMsOf(h: Hash) {
  return (Number(h.secs) || ROOM_DEFAULT_ROUND_SECS) * 1000;
}

function yearsOf(h: Hash) {
  return {
    yearFrom: Number(h.yearFrom) || COVER_MIN_YEAR,
    yearTo: Number(h.yearTo) || new Date().getFullYear(),
  };
}

function roundPhase(
  h: Hash,
  i: number
): IRoomRound["phase"] {
  if (!h[`cover:${i}`] || !h[`start:${i}`]) return "waiting";
  return h[`end:${i}`] ? "ended" : "active";
}

//VIEW

function revealOf(
  h: Hash,
  i: number,
  cover: IRoomCoverPost
): IRoomReveal {

  const { title, url } = cover;
  const win = h[`win:${i}`] as IStoredWin | undefined;
  if (!win) return { title, url, winner: null };

  const player = h[`p:${win.pid}`] as IStoredPlayer | undefined;
  return { title, url, winner: { nickname: player?.nickname ?? "?", points: win.points } };

}

function roundView(
  h: Hash,
  i: number
): IRoomRound {

  const phase = roundPhase(h, i);
  if (phase === "waiting") return { index: i, phase };

  const cover = h[`cover:${i}`] as IRoomCoverPost;
  const start = h[`start:${i}`] as number;
  
  const round: IRoomRound = {
    index: i,
    phase,
    startedAt: start,
    endsAt: start + roundMsOf(h),
    image: cover.image,
    title: cover.title,
    publisher: cover.publisher,
    year: cover.year,
    order: cover.order,
  };

  if (phase === "ended") round.reveal = revealOf(h, i, cover);
  
  return round;

}

function feedOf(
  h: Hash,
  i: number
): IRoomFeedEntry[] {

  const prefix = `g:${i}:`;
  return Object.keys(h)
  .filter((k) => {
    return k.startsWith(prefix);
  })
  .map((k) => {
    const { pid, nickname, text } = h[k] as IStoredGuess;
    return { id: Number(k.slice(prefix.length)), playerId: pid, nickname, text };
  })
  .sort((a, b) => {
    return a.id - b.id;
  })
  .slice(-FEED_SIZE);

}

function playerViews(
  h: Hash,
  now: number
): IRoomPlayer[] {

  const cur = roundOf(h);
  const hostId = String(h.host);
  
  return playersOf(h)
  .sort(byJoinOrder)
  .map(({ id, nickname }) => {
    return {
      id,
      nickname,
      score: Number(h[`score:${id}`] ?? 0),
      gained: Number(h[`gain:${cur}:${id}`] ?? 0),
      gone: !isAlive(h, id, now),
      host: id === hostId,
    };
  });

}

function nextMissingCover(h: Hash) {

  const cur = roundOf(h);
  const missing = [cur, cur + 1].find((r) => {
    return r < Number(h.rounds) && !h[`cover:${r}`];
  });

  return missing ?? null;

}

function viewOf({ h, code, pid, now }: ILoaded): IRoomState {

  const cur = roundOf(h);
  const status = h.status as IRoomState["status"];
  const playing = status === "playing";
  const hostId = String(h.host);

  return {
    code,
    now,
    status,
    rounds: Number(h.rounds),
    roundMs: roundMsOf(h),
    ...yearsOf(h),
    you: pid,
    hostId,
    players: playerViews(h, now),
    round: playing ? roundView(h, cur) : null,
    feed: playing ? feedOf(h, cur) : [],
    need: playing && pid === hostId ? nextMissingCover(h) : null,
  };

}

//GAME STATE

async function passHostIfGone(
  db: Redis,
  code: string,
  h: Hash,
  now: number
) {

  if (isAlive(h, String(h.host), now)) return;

  const next = alivePlayers(h, now).sort(byJoinOrder)[0];
  if (!next) return;

  h.host = next.id;
  await db.hset(roomKey(code), { host: next.id });

}

async function startRoundIfReady(
  db: Redis,
  code: string,
  h: Hash,
  i: number,
  now: number
) {

  if (h[`start:${i}`] || !h[`cover:${i}`]) return;

  await db.hsetnx(roomKey(code), `start:${i}`, now);
  h[`start:${i}`] = now;

}

async function endRoundIfOver(
  db: Redis,
  code: string,
  h: Hash,
  i: number,
  now: number
) {

  const start = h[`start:${i}`] as number | undefined;
  if (!start || h[`end:${i}`]) return;

  const win = h[`win:${i}`] as IStoredWin | undefined;
  const deadline = start + roundMsOf(h);
  if (!win && now < deadline) return;

  const at = win ? win.at : deadline;
  await db.hsetnx(roomKey(code), `end:${i}`, at);
  h[`end:${i}`] = at;

}

async function settle(
  db: Redis,
  code: string,
  h: Hash,
  now: number
) {

  await passHostIfGone(db, code, h, now);
  if (h.status !== "playing") return;

  const i = roundOf(h);
  if (i >= Number(h.rounds)) {
    await db.hset(roomKey(code), { status: "finished" });
    h.status = "finished";
    return;
  }

  await startRoundIfReady(db, code, h, i, now);
  await endRoundIfOver(db, code, h, i, now);

}

async function resetToLobby(
  db: Redis,
  code: string,
  h: Hash
) {

  const key = roomKey(code);
  const leftKeys = playersOf(h)
  .filter(({ id }) => {
    return h[`left:${id}`];
  })
  .flatMap(({ id }) => {
    const tokensAndHost = Object.keys(h).filter((k) => {
      return h[k] === id;
    });
    return [`p:${id}`, `seen:${id}`, `left:${id}`, ...tokensAndHost];
  });

  const stale = Object.keys(h).filter((k) => {
    return ROUND_KEYS.test(k) || k === "feedseq" || leftKeys.includes(k);
  });

  if (stale.length) await db.hdel(key, ...stale);
  await db.hset(key, { status: "lobby", cur: 0 });

  for (const k of stale) delete h[k];
  h.status = "lobby";
  h.cur = 0;

}

//MEMBERSHIP

function createRoom(
  db: Redis,
  code: string,
  rounds: number
) {

  return db.eval<[number, number], number>(
    CREATE_ROOM, 
    [roomKey(code)], 
    [TTL_S, rounds]
  );

}

async function createRoomWithFreshCode(
  db: Redis,
  rounds: number
) {

  for (let attempt = 0; attempt < CODE_ATTEMPTS; attempt++) {
    const code = randomCode();
    if (await createRoom(db, code, rounds)) return code;
  }
  return null;

}

async function addPlayer(
  db: Redis,
  code: string,
  nickname: string,
  now: number
) {

  const pid = newPlayerId();
  const token = crypto.randomUUID();
  await db.hset(roomKey(code), {
    [`p:${pid}`]: { nickname, joinedAt: now },
    [`tok:${token}`]: pid,
    [`seen:${pid}`]: now,
  });
  await db.expire(roomKey(code), TTL_S);
  return { pid, token };

}

async function removePlayer({ db, code, h, pid }: ILoaded) {

  const tokens = Object.keys(h).filter((k) => {
    return k.startsWith("tok:") && h[k] === pid;
  });

  await db.hdel(
    roomKey(code), 
    `p:${pid}`, 
    `seen:${pid}`, 
    ...tokens
  );

}

async function markAsLeft({ db, code, pid }: ILoaded) {

  await db.hset(
    roomKey(code), 
    { [`seen:${pid}`]: 0, 
    [`left:${pid}`]: 1 }
  );

}

function sleep(ms: number) {

  return new Promise((resolve) => {
    return setTimeout(resolve, ms);
  });

}

async function waitForRoom(
  db: Redis,
  code: string
) {

  for (let attempt = 0; attempt < ACTIVITY_WAIT_TRIES; attempt++) {
    const h = await readRoom(db, code);
    if (h) return h;
    await sleep(ACTIVITY_WAIT_MS);
  }
  return null;

}

async function loadActivityRoom(
  db: Redis,
  id: string
) {

  const aKey = activityKey(id);

  for (let attempt = 0; attempt < ACTIVITY_ATTEMPTS; attempt++) {
    
    const existing = await db.get<string>(aKey);
    if (existing) {
      const h = await waitForRoom(db, existing);
      if (h) return { code: existing, h, created: false };
      await db.del(aKey);
      continue;
    }

    const code = randomCode();
    if (!(await db.set(aKey, code, { nx: true, ex: TTL_S }))) continue;

    if (await createRoom(db, code, ROOM_ROUND_CHOICES[0])) {
      return { code, h: { status: "lobby" } as Hash, created: true };
    }

    await db.del(aKey);
    
  }

  return null;

}

//GUESSES

function claimsOf(body: Record<string, unknown> | undefined): IClaims {

  const title = body?.correct === true;
  const series = title || body?.series === true;
  const volume = title || (body?.series === true && body?.volume === true);
  return { series, volume, title };

}

async function scoreClaims(
  { db, code, h, pid, now }: ILoaded,
  i: number,
  claims: IClaims
) {

  const key = roomKey(code);
  const start = h[`start:${i}`] as number;
  const table = tierPoints(revealedCount(now - start, roundMsOf(h)));

  async function claimTier(
    tier: number,
    claimed: boolean
  ) {

    if (!claimed) return 0;
    const first = await db.hsetnx(key, `tier:${i}:${pid}:${tier}`, 1);
    return first ? table[tier] : 0;

  }

  let points = await claimTier(TIER_SERIES, claims.series);
  points += await claimTier(TIER_VOLUME, claims.volume);

  if (claims.title) {
    const win: IStoredWin = { pid, at: now, points: points + table[TIER_TITLE] };
    if (await db.hsetnx(key, `win:${i}`, win)) points += table[TIER_TITLE];
  }

  if (points) {
    await db.hincrby(key, `score:${pid}`, points);
    await db.hincrby(key, `gain:${i}:${pid}`, points);
  }

  return points;

}

async function addToFeed(
  { db, code, h, pid }: ILoaded,
  i: number,
  text: string
) {

  const key = roomKey(code);
  const seq = await db.hincrby(key, "feedseq", 1);
  const { nickname } = h[`p:${pid}`] as IStoredPlayer;
  const guess: IStoredGuess = { pid, nickname, text };
  await db.hset(key, { [`g:${i}:${seq}`]: guess });

}

//VALIDATION

function isCoverText(value: unknown): value is string {

  return typeof value === "string" 
  && value.length > 0 
  && value.length <= COVER_TEXT_MAX_LENGTH;

}

function isFragmentOrder(value: unknown): value is number[] {

  const expected = ROOM_FRAGMENTS - 1;
  return (
    Array.isArray(value) &&
    value.length === expected &&
    new Set(value).size === expected &&
    value.every((n) => {
      return Number.isInteger(n) && n >= 1 && n <= expected;
    })
  );

}

function parseCover(raw: unknown): IRoomCoverPost | null {

  if (!raw || typeof raw !== "object") return null;

  const { title, image, url, publisher, year, order } = raw as Record<string, unknown>;
  if (!isCoverText(title) || !isCoverText(image) || !isCoverText(url)) return null;
  if (!isCoverText(publisher) || !image.startsWith("https://")) return null;
  if (!Number.isInteger(year) || !isFragmentOrder(order)) return null;

  return { title, image, url, publisher, year: year as number, order };

}

//REQUEST HELPERS

function codeOf(req: express.Request) {
  return String(req.params.code ?? "").toUpperCase();
}

function requireRedis(res: express.Response): Redis | null {
  const db = getRedis();
  if (!db) res.sendStatus(503);
  return db;
}

async function allowRequest(
  db: Redis,
  req: express.Request,
  res: express.Response,
  action: "create" | "join",
  limit: number
) {

  const key = `rooms:${action}:${clientIp(req)}`;
  const allowed = await withinLimit(db, key, limit, LIMIT_WINDOW_S);
  if (!allowed) res.sendStatus(429);
  return allowed;

}

function sendError(
  res: express.Response,
  status: number,
  error: string
) {

  res.status(status).json({ error });

}

function sendView(
  res: express.Response,
  loaded: ILoaded
) {

  res.json(viewOf(loaded));

}

async function keepPresence(
  db: Redis,
  code: string,
  h: Hash,
  pid: string,
  now: number
) {

  const key = roomKey(code);

  if (h[`left:${pid}`]) {
    await db.expire(key, TTL_S);
    return;
  }

  if (now - seenAt(h, pid) < ROOM_HEARTBEAT_MS) return;

  h[`seen:${pid}`] = now;

  await db
  .pipeline()
  .hset(key, { [`seen:${pid}`]: now })
  .expire(key, TTL_S)
  .exec();

}

async function load(
  req: express.Request,
  res: express.Response
): Promise<ILoaded | null> {

  const db = requireRedis(res);
  if (!db) return null;

  const code = codeOf(req);
  const h = isRoomCode(code) ? await readRoom(db, code) : null;
  if (!h) {
    res.sendStatus(404);
    return null;
  }

  const token = req.get("x-room-token");
  const pid = token ? h[`tok:${token}`] : undefined;
  if (typeof pid !== "string" || !h[`p:${pid}`]) {
    res.sendStatus(401);
    return null;
  }

  const now = Date.now();
  await keepPresence(db, code, h, pid, now);
  await settle(db, code, h, now);
  
  return { db, code, h, pid, now };

}

async function loadAsHost(
  req: express.Request,
  res: express.Response
) {

  const loaded = await load(req, res);
  if (!loaded) return null;

  if (loaded.pid !== loaded.h.host) {
    res.sendStatus(403);
    return null;
  }

  return loaded;

}

const storageError: express.ErrorRequestHandler = (err, _req, res, next) => {

  if (res.headersSent || err.type) return next(err);
  res.sendStatus(502);

};

//ROUTES

export const roomsRouter = express.Router();

roomsRouter.use(noStore, express.json({ limit: JSON_SIZE_LIMIT }));

roomsRouter.post("/", async (req, res) => {
  
  const db = requireRedis(res);
  if (!db) return;

  const nickname = sanitizeNickname(req.body?.nickname);
  const rounds = Number(req.body?.rounds);
  if (!nickname || !ROOM_ROUND_CHOICES.includes(rounds)) {
    res.sendStatus(400);
    return;
  }

  if (!(await allowRequest(db, req, res, "create", CREATE_LIMIT))) return;

  const now = Date.now();
  const code = await createRoomWithFreshCode(db, rounds);
  if (!code) {
    res.sendStatus(503);
    return;
  }

  const { pid, token } = await addPlayer(db, code, nickname, now);
  await db.hset(roomKey(code), { host: pid });
  
  res.json({ code, pid, token });

});

roomsRouter.post("/activity", async (req, res) => {
  
  const db = requireRedis(res);
  if (!db) return;

  const nickname = sanitizeNickname(req.body?.nickname);
  const id = req.body?.instanceId;
  if (!nickname || typeof id !== "string" || !ACTIVITY_ID.test(id)) {
    res.sendStatus(400);
    return;
  }

  if (!(await allowRequest(db, req, res, "join", JOIN_LIMIT))) return;

  const room = await loadActivityRoom(db, id);
  if (!room) {
    res.sendStatus(503);
    return;
  }

  const { code, h, created } = room;
  const now = Date.now();
  if (!created) {
    if (h.status === "finished") await resetToLobby(db, code, h);
    if (isFull(h, now)) {
      sendError(res, 409, "Room is full.");
      return;
    }
  }

  const { pid, token } = await addPlayer(db, code, nickname, now);
  if (created) await db.hset(roomKey(code), { host: pid });
  await db.expire(activityKey(id), TTL_S);
  res.json({ code, pid, token });

});

roomsRouter.post("/:code/join", async (req, res) => {
  
  const db = requireRedis(res);
  if (!db) return;

  const code = codeOf(req);
  const nickname = sanitizeNickname(req.body?.nickname);
  if (!isRoomCode(code) || !nickname) {
    res.sendStatus(400);
    return;
  }

  if (!(await allowRequest(db, req, res, "join", JOIN_LIMIT))) return;

  const h = await readRoom(db, code);
  if (!h) {
    res.sendStatus(404);
    return;
  }

  const now = Date.now();
  if (isFull(h, now)) {
    sendError(res, 409, "Room is full.");
    return;
  }

  const { pid, token } = await addPlayer(db, code, nickname, now);
  res.json({ code, pid, token });

});

roomsRouter.get("/:code", async (req, res) => {
  
  const loaded = await load(req, res);
  if (!loaded) return;

  sendView(res, loaded);

});

roomsRouter.post("/:code/settings", async (req, res) => {
  
  const loaded = await loadAsHost(req, res);
  if (!loaded) return;

  const { db, code, h } = loaded;
  if (h.status !== "lobby") {
    res.sendStatus(409);
    return;
  }

  const { roundSecs, yearFrom, yearTo } = req.body ?? {};
  const patch: Record<string, number> = {};

  if (roundSecs !== undefined) {
    if (!isRoundSecs(roundSecs)) {
      res.sendStatus(400);
      return;
    }
    patch.secs = roundSecs;
  }

  if (yearFrom !== undefined || yearTo !== undefined) {
    const current = yearsOf(h);
    const years = {
      yearFrom: yearFrom ?? current.yearFrom,
      yearTo: yearTo ?? current.yearTo,
    };
    if (!isYearRange(years.yearFrom, years.yearTo)) {
      res.sendStatus(400);
      return;
    }
    Object.assign(patch, years);
  }

  if (Object.keys(patch).length) {
    await db.hset(roomKey(code), patch);
    Object.assign(h, patch);
  }

  sendView(res, loaded);

});

roomsRouter.post("/:code/start", async (req, res) => {

  const loaded = await loadAsHost(req, res);
  if (!loaded) return;

  const { db, code, h } = loaded;
  if (h.status !== "lobby") {
    res.sendStatus(409);
    return;
  }

  await db.hset(roomKey(code), { status: "playing", cur: 0 });
  h.status = "playing";
  h.cur = 0;
  
  sendView(res, loaded);

});

roomsRouter.post("/:code/covers", async (req, res) => {
  
  const loaded = await loadAsHost(req, res);
  if (!loaded) return;

  const { db, code, h } = loaded;
  const round = Number(req.body?.round);
  const cur = roundOf(h);

  const wanted = Number.isInteger(round) && round >= cur && round <= cur + 1 && round < Number(h.rounds);
  if (h.status !== "playing" || !wanted) {
    res.sendStatus(409);
    return;
  }

  const cover = parseCover(req.body?.cover);
  if (!cover) {
    res.sendStatus(400);
    return;
  }

  const stored = await db.hsetnx(roomKey(code), `cover:${round}`, cover);
  res.json({ stored: Boolean(stored) });

});

roomsRouter.post("/:code/guess", async (req, res) => {
  
  const loaded = await load(req, res);
  if (!loaded) return;

  const { db, code, h, pid } = loaded;
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text || text.length > ROOM_GUESS_MAX_LENGTH) {
    res.sendStatus(400);
    return;
  }

  const i = roundOf(h);
  const isCurrentRound = Number(req.body?.round) === i;
  if (!isCurrentRound || h.status !== "playing" || roundPhase(h, i) !== "active") {
    sendError(res, 409, "No round in progress.");
    return;
  }

  const gate = await db.set(`${roomKey(code)}:gap:${pid}`, 1, { nx: true, px: GUESS_GAP_MS });
  if (!gate) {
    res.sendStatus(429);
    return;
  }

  const claims = claimsOf(req.body);
  const points = await scoreClaims(loaded, i, claims);
  if (!claims.title) await addToFeed(loaded, i, text);
  
  res.json({ points });

});

roomsRouter.post("/:code/next", async (req, res) => {
  
  const loaded = await loadAsHost(req, res);
  if (!loaded) return;

  const { db, code, h, now } = loaded;
  const i = roundOf(h);
  if (h.status !== "playing" || roundPhase(h, i) !== "ended") {
    res.sendStatus(409);
    return;
  }

  if (await db.hsetnx(roomKey(code), `adv:${i}`, 1)) {
    await db.hset(roomKey(code), { cur: i + 1 });
  } h.cur = i + 1;

  await settle(db, code, h, now);
  sendView(res, loaded);

});

roomsRouter.post("/:code/rematch", async (req, res) => {
  
  const loaded = await loadAsHost(req, res);
  if (!loaded) return;

  const { db, code, h } = loaded;
  if (h.status !== "finished") {
    res.sendStatus(409);
    return;
  }

  await resetToLobby(db, code, h);
  sendView(res, loaded);

});

roomsRouter.post("/:code/leave", async (req, res) => {
  
  const loaded = await load(req, res);
  if (!loaded) return;

  if (loaded.h.status === "lobby") {
    await removePlayer(loaded);
  } else {
    await markAsLeft(loaded);
  }

  res.sendStatus(204);

});

roomsRouter.use(storageError);
