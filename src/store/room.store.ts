import { ultraCompState, type IUltraCompStateStateful } from "ultra-light-js";
import { COVER_MIN_YEAR, NICKNAME_STORAGE_KEY, WIKI_LABELS } from "../domain/constants";
import {
  ROOM_FRAGMENTS,
  ROOM_HEARTBEAT_MS,
  ROOM_LOBBY_POLL_MS,
  ROOM_POLL_MS,
  type IRoomGuessResult,
  type IRoomSettings,
  type IRoomState,
} from "../domain/multiplayer";
import type { CoverWikiId } from "../domain/types";
import {
  RoomError,
  createRoom,
  fetchRoom,
  joinRoom,
  leaveRoom,
  nextRoomRound,
  postCover,
  sendGuess,
  startRoom,
  updateRoomSettings,
} from "../services/room.service";
import { compareTitles, normalize } from "../domain/title-feedback";
import { pickRandomIssue } from "../services/wiki.service";

const SESSION_KEY = "pals-game:room";
const WIKIS: CoverWikiId[] = ["dc", "marvel"];
const PICK_ATTEMPTS = 4;
const MAX_FAILED_POLLS = 10;
const PICK_BACKOFF_MS = 5000;

interface ISession {
  code: string;
  pid: string;
  token: string;
}

export interface IOwnGuess {
  round: number;
  text: string;
  result: IRoomGuessResult;
  pending: boolean;
}

export type RoomStatus = "idle" | "connecting" | "synced" | "degraded" | "finished";

let pollTimer: ReturnType<typeof setTimeout> | undefined;
let polling = false;
let failedPolls = 0;
let picking: number | null = null;
let ticking = false;
let pickAfter = 0;
let sentSeq = 0;
let appliedSeq = 0;

interface IRoomStore {
  status: IUltraCompStateStateful<RoomStatus>;
  session: IUltraCompStateStateful<ISession | null>;
  room: IUltraCompStateStateful<IRoomState | null>;
  error: IUltraCompStateStateful<string | null>;
  offset: IUltraCompStateStateful<number>;
  guesses: IUltraCompStateStateful<IOwnGuess[]>;
  pickError: IUltraCompStateStateful<string | null>;
}

export const ROOM_STORE: IRoomStore = ultraCompState({
  status: "idle" as RoomStatus,
  session: null as ISession | null,
  room: null as IRoomState | null,
  error: null as string | null,
  offset: 0,
  guesses: [] as IOwnGuess[],
  pickError: null as string | null,
});

export const serverNow = () => {
  return Date.now() + ROOM_STORE.offset.get();
};

const ownGuesses = (round: number) => {
  return ROOM_STORE.guesses.get().filter((g) => {
    return g.round === round;
  });
};

export const hasWonRound = (round: number) => {
  return ownGuesses(round).some((g) => {
    return g.result.correct;
  });
};

export const readNickname = () => {
  try {
    return localStorage.getItem(NICKNAME_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
};

const saveNickname = (nickname: string) => {
  try {
    localStorage.setItem(NICKNAME_STORAGE_KEY, nickname);
  } catch {}
};

const persist = () => {
  try {
    const session = ROOM_STORE.session.get();

    if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {}
};

const restore = (): ISession | null => {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);

    return raw ? (JSON.parse(raw) as ISession) : null;
  } catch {
    return null;
  }
};

const randomItem = <T>(items: T[]): T => {
  return items[Math.floor(Math.random() * items.length)];
};

const shuffledOrder = () => {
  const order = Array.from({ length: ROOM_FRAGMENTS - 1 }, (_, i) => {
    return i + 1;
  });

  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [order[i], order[j]] = [order[j], order[i]];
  }

  return order;
};

async function pickAndPost(s: ISession, round: number) {
  picking = round;
  let failure: unknown;

  try {
    for (let attempt = 0; attempt < PICK_ATTEMPTS && ROOM_STORE.session.get() === s; attempt++) {
      try {
        const room = ROOM_STORE.room.get();
        const from = room?.yearFrom ?? COVER_MIN_YEAR;
        const to = room?.yearTo ?? new Date().getFullYear();
        const year = from + Math.floor(Math.random() * (to - from + 1));
        const issue = await pickRandomIssue(randomItem(WIKIS), year);

        await postCover(s.code, s.token, round, {
          title: issue.title,
          image: issue.cover,
          url: issue.url,
          publisher: WIKI_LABELS[issue.wiki],
          year: issue.year,
          order: shuffledOrder(),
        });

        ROOM_STORE.pickError.set(null);

        return;
      } catch (e) {
        if (e instanceof RoomError && e.status !== 0) return;
        failure = e;
      }
    }

    if (ROOM_STORE.session.get() !== s) return;
    pickAfter = Date.now() + PICK_BACKOFF_MS;
    ROOM_STORE.pickError.set(failure instanceof Error ? failure.message : "Something went wrong.");
  } finally {
    picking = null;
  }
}

const stopPolling = () => {
  polling = false;
  clearTimeout(pollTimer);
};

const clearPicking = () => {
  picking = null;
  pickAfter = 0;
  ROOM_STORE.pickError.set(null);
};

const reset = (message: string | null) => {
  stopPolling();
  clearPicking();
  failedPolls = 0;
  ROOM_STORE.error.set(message);
  ROOM_STORE.guesses.set([]);
  ROOM_STORE.room.set(null);
  ROOM_STORE.session.set(null);
  persist();
  ROOM_STORE.status.set("idle");
};

const applyRoom = (next: IRoomState, seq = ++sentSeq) => {
  appliedSeq = seq;
  const finished = next.status === "finished";

  if (finished) polling = false;
  ROOM_STORE.room.set(next);
  ROOM_STORE.status.set(finished ? "finished" : "synced");
};

function pollNow() {
  clearTimeout(pollTimer);
  void tick();
}

async function tick() {
  if (ticking) return;
  ticking = true;

  try {
    await pollOnce();
  } finally {
    ticking = false;
  }

  if (ROOM_STORE.session.get() && polling) {
    const visibleDelay =
      ROOM_STORE.room.get()?.status === "lobby" ? ROOM_LOBBY_POLL_MS : ROOM_POLL_MS;

    const delay = document.hidden ? ROOM_HEARTBEAT_MS : visibleDelay;

    pollTimer = setTimeout(tick, delay);
  }
}

document.addEventListener("visibilitychange", () => {
  if (!ROOM_STORE.session.get() || !polling || document.hidden) return;
  pollNow();
});

async function pollOnce() {
  const s = ROOM_STORE.session.get();

  if (!s || !polling) return;
  const seq = ++sentSeq;

  try {
    const next = await fetchRoom(s.code, s.token);

    if (ROOM_STORE.session.get() !== s || seq < appliedSeq) return;
    failedPolls = 0;
    ROOM_STORE.offset.set(next.now - Date.now());
    ROOM_STORE.error.set(null);
    applyRoom(next, seq);
    if (next.need === null) ROOM_STORE.pickError.set(null);
    else if (picking === null && Date.now() >= pickAfter) void pickAndPost(s, next.need);
  } catch (e) {
    if (ROOM_STORE.session.get() !== s) return;
    if (e instanceof RoomError && (e.status === 404 || e.status === 401))
      return reset(e.status === 404 ? "This room has expired." : e.message);
    if (++failedPolls >= MAX_FAILED_POLLS) return reset("Lost connection to the room.");
    if (ROOM_STORE.room.get()) ROOM_STORE.status.set("degraded");
  }
}

const begin = (next: ISession) => {
  stopPolling();
  failedPolls = 0;
  clearPicking();
  ROOM_STORE.error.set(null);
  ROOM_STORE.guesses.set([]);
  ROOM_STORE.room.set(null);
  ROOM_STORE.session.set(next);
  persist();
  ROOM_STORE.status.set("connecting");
  startPolling();
};

function startPolling() {
  if (polling || !ROOM_STORE.session.get()) return;
  polling = true;
  void tick();
}

export function resumeRoom() {
  if (ROOM_STORE.session.get()) return startPolling();
  const saved = restore();

  if (saved) begin(saved);
}

export async function hostRoom(nickname: string, rounds: number) {
  const joined = await createRoom(nickname, rounds);

  saveNickname(nickname);
  begin(joined);
}

export async function enterRoom(code: string, nickname: string) {
  const joined = await joinRoom(code, nickname);

  saveNickname(nickname);
  begin(joined);
}

export async function saveSettings(settings: Partial<IRoomSettings>) {
  const s = ROOM_STORE.session.get();

  if (!s) return;
  const next = await updateRoomSettings(s.code, s.token, settings);

  if (ROOM_STORE.session.get() !== s) return;
  applyRoom(next);
}

export async function startGame() {
  const s = ROOM_STORE.session.get();

  if (!s) return;
  const next = await startRoom(s.code, s.token);

  if (ROOM_STORE.session.get() !== s) return;
  applyRoom(next);
  pollNow();
}

export async function nextRound() {
  const s = ROOM_STORE.session.get();

  if (!s) return;
  const next = await nextRoomRound(s.code, s.token);

  if (ROOM_STORE.session.get() !== s) return;
  applyRoom(next);
  pollNow();
}

const patchGuess = (entry: IOwnGuess, patch: Partial<IOwnGuess>) => {
  ROOM_STORE.guesses.set(
    ROOM_STORE.guesses.get().map((g) => {
      return g === entry ? { ...entry, ...patch } : g;
    }),
  );
};

export interface IRoomGuessSubmission {
  result: IRoomGuessResult;
  settled: Promise<IRoomGuessResult>;
}

export function submitRoomGuess(text: string): IRoomGuessSubmission | null {
  const s = ROOM_STORE.session.get();
  const round = ROOM_STORE.room.get()?.round;

  if (!s || !round) return null;
  const secret = round.title;

  if (round.phase !== "active" || !secret) return null;
  const correct = normalize(text) === normalize(secret);
  const feedback = correct ? null : compareTitles(text, secret);
  const result: IRoomGuessResult = { correct, points: 0, feedback };
  const entry: IOwnGuess = { round: round.index, text, result, pending: true };

  ROOM_STORE.guesses.set([...ROOM_STORE.guesses.get(), entry]);

  const settled = (async () => {
    try {
      const sent = await sendGuess(s.code, s.token, round.index, text, {
        correct,
        series: feedback?.series === true,
        volume: feedback?.volume === "match",
      });

      const final: IRoomGuessResult = { ...result, points: sent.points };

      if (ROOM_STORE.session.get() === s) {
        await pollOnce();
        patchGuess(entry, { result: final, pending: false });
      }

      return final;
    } catch (e) {
      if (ROOM_STORE.session.get() === s) {
        ROOM_STORE.guesses.set(
          ROOM_STORE.guesses.get().filter((g) => {
            return g !== entry;
          }),
        );
      }

      throw e;
    }
  })();

  return { result, settled };
}

export function leaveCurrentRoom() {
  const s = ROOM_STORE.session.get();

  if (!s) return;
  void leaveRoom(s.code, s.token);
  reset(null);
}
