import type { IRoomCoverPost, IRoomJoin, IRoomSettings, IRoomState } from "../domain/multiplayer";

export class RoomError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const MESSAGES: Record<number, string> = {
  400: "That doesn't look right. Check the details and try again.",
  401: "You are no longer part of this room.",
  404: "Room not found. Check the code.",
  409: "That can't be done right now.",
  429: "Too many requests. Slow down a moment.",
  503: "Multiplayer is unavailable right now.",
};

async function call<T>(method: string, path: string, token?: string, body?: unknown): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`/api/rooms${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { "x-room-token": token } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new RoomError(0, "Can't reach the server.");
  }

  if (!res.ok) {
    let message = MESSAGES[res.status] ?? "Something went wrong.";

    try {
      const data = await res.json();

      if (typeof data?.error === "string") message = data.error;
    } catch {}

    throw new RoomError(res.status, message);
  }

  return res.status === 204 ? (undefined as T) : res.json();
}

export const createRoom = (nickname: string, rounds: number) => {
  return call<IRoomJoin>("POST", "", undefined, { nickname, rounds });
};

export const joinRoom = (code: string, nickname: string) => {
  return call<IRoomJoin>("POST", `/${code}/join`, undefined, { nickname });
};

export const fetchRoom = (code: string, token: string) => {
  return call<IRoomState>("GET", `/${code}`, token);
};

export const updateRoomSettings = (
  code: string,
  token: string,
  settings: Partial<IRoomSettings>,
) => {
  return call<IRoomState>("POST", `/${code}/settings`, token, settings);
};

export const startRoom = (code: string, token: string) => {
  return call<IRoomState>("POST", `/${code}/start`, token, {});
};

export const nextRoomRound = (code: string, token: string) => {
  return call<IRoomState>("POST", `/${code}/next`, token, {});
};

export const postCover = (code: string, token: string, round: number, cover: IRoomCoverPost) => {
  return call<{ stored: boolean }>("POST", `/${code}/covers`, token, { round, cover });
};

export const sendGuess = (
  code: string,
  token: string,
  round: number,
  text: string,
  claim: { correct: boolean; series: boolean; volume: boolean },
) => {
  return call<{ points: number }>("POST", `/${code}/guess`, token, { round, text, ...claim });
};

export const leaveRoom = (code: string, token: string) => {
  return call<void>("POST", `/${code}/leave`, token, {}).catch(() => {});
};
