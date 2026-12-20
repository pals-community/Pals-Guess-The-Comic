import { COVER_FRAGMENTS_DEFAULT, COVER_MIN_YEAR } from "./constants.ts";
import type { ITitleFeedback } from "./title-feedback.ts";

//TYPES & INTERFACES

export interface IRoomPlayer {
  id: string;
  nickname: string;
  score: number;
  gained: number;
  gone: boolean;
  host: boolean;
}

export interface IRoomReveal {
  title: string;
  url: string;
  winner: { nickname: string; points: number } | null;
}

export interface IRoomRound {
  index: number;
  phase: "waiting" | "active" | "ended";
  startedAt?: number;
  endsAt?: number;
  image?: string;
  title?: string;
  publisher?: string;
  year?: number;
  order?: number[];
  reveal?: IRoomReveal;
}

export interface IRoomFeedEntry {
  id: number;
  playerId: string;
  nickname: string;
  text: string;
}

export interface IRoomState {
  code: string;
  now: number;
  status: "lobby" | "playing" | "finished";
  rounds: number;
  roundMs: number;
  yearFrom: number;
  yearTo: number;
  you: string;
  hostId: string;
  players: IRoomPlayer[];
  round: IRoomRound | null;
  feed: IRoomFeedEntry[];
  need: number | null;
}

export interface IRoomSettings {
  roundSecs: number;
  yearFrom: number;
  yearTo: number;
}

export interface IRoomJoin {
  code: string;
  pid: string;
  token: string;
}

export interface IRoomCoverPost {
  title: string;
  image: string;
  url: string;
  publisher: string;
  year: number;
  order: number[];
}

export interface IRoomGuessResult {
  correct: boolean;
  points: number;
  feedback: ITitleFeedback | null;
}

//CONSTANTS

export const ROOM_MAX_PLAYERS = 8;

export const ROOM_ROUND_CHOICES = [5, 10];

export const ROOM_CODE_LENGTH = 5;

export const ROOM_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export const ROOM_FRAGMENTS = COVER_FRAGMENTS_DEFAULT;

export const ROOM_ROUND_SECS_CHOICES = [30, 60, 90, 120, 180];

export const ROOM_DEFAULT_ROUND_SECS = 120;

export const ROOM_ROUND_MS = ROOM_DEFAULT_ROUND_SECS * 1000;

export const ROOM_GONE_MS = 15000;

export const ROOM_POLL_MS = 1000;

export const ROOM_LOBBY_POLL_MS = 2000;

export const ROOM_HEARTBEAT_MS = 5000;

export const ROOM_GUESS_MAX_LENGTH = 120;

export const TIER_SERIES = 1;

export const TIER_VOLUME = 2;

export const TIER_TITLE = 4;

const ROOM_STAGES = ROOM_FRAGMENTS - 1;

const ROOM_LAST_STAGE_SHARE = 0.3;

const ROOM_POINTS = [100, 85, 70, 55, 40, 28, 18, 10];

//HELPERS

const roomRevealMs = (roundMs: number) => {
  return (roundMs * (1 - ROOM_LAST_STAGE_SHARE)) / (ROOM_STAGES - 1);
};

const pointsFor = (revealed: number) => {
  return ROOM_POINTS[Math.min(Math.max(revealed, 1), ROOM_POINTS.length) - 1];
};

export const revealedCount = (elapsedMs: number, roundMs = ROOM_ROUND_MS) => {
  return Math.min(1 + Math.floor(Math.max(0, elapsedMs) / roomRevealMs(roundMs)), ROOM_STAGES);
};

export const tierPoints = (revealed: number): Record<number, number> => {
  const base = pointsFor(revealed);
  const share = Math.floor(base / 4);
  return { 
    [TIER_SERIES]: share, 
    [TIER_VOLUME]: share, 
    [TIER_TITLE]: base - 2 * share 
  };
};

export const isRoundSecs = (value: unknown): value is number => {
  return ROOM_ROUND_SECS_CHOICES.includes(value as number);
};

export const isYearRange = (from: unknown, to: unknown) => {
  const max = new Date().getFullYear();
  return (
    Number.isInteger(from) &&
    Number.isInteger(to) &&
    (from as number) >= COVER_MIN_YEAR &&
    (to as number) <= max &&
    (from as number) <= (to as number)
  );
};

export const isRoomCode = (value: unknown): value is string => {
  return (
    typeof value === "string" &&
    value.length === ROOM_CODE_LENGTH &&
    [...value].every((c) => {
      return ROOM_CODE_ALPHABET.includes(c);
    })
  );
};
