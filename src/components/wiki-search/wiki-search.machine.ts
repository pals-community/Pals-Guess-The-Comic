export type SearchState =
  | { kind: "idle" }
  | { kind: "loading"; query: string; req: number }
  | { kind: "results"; items: string[]; active: number }
  | { kind: "empty" }
  | { kind: "error" };

export type SearchEvent =
  | { type: "input"; text: string; minChars: number }
  | { type: "debounced" }
  | { type: "resolved"; req: number; titles: string[] }
  | { type: "rejected"; req: number }
  | { type: "move"; delta: 1 | -1 }
  | { type: "hover"; index: number }
  | { type: "close" };

export type SearchEffect =
  { type: "startTimer" } | { type: "cancelTimer" } | { type: "fetch"; query: string; req: number };

export const IDLE: SearchState = { kind: "idle" };

export function transition(
  s: SearchState,
  e: SearchEvent,
  nextReq: () => number,
): [SearchState, SearchEffect[]] {
  switch (e.type) {
    case "input":
      if (e.text.trim().length < e.minChars) return [IDLE, [{ type: "cancelTimer" }]];

      return [
        { kind: "loading", query: e.text.trim(), req: nextReq() },
        [{ type: "cancelTimer" }, { type: "startTimer" }],
      ];

    case "debounced":
      return s.kind === "loading" ? [s, [{ type: "fetch", query: s.query, req: s.req }]] : [s, []];

    case "resolved":
      if (s.kind !== "loading" || s.req !== e.req) return [s, []];

      return e.titles.length
        ? [{ kind: "results", items: e.titles, active: -1 }, []]
        : [{ kind: "empty" }, []];

    case "rejected":
      return s.kind === "loading" && s.req === e.req ? [{ kind: "error" }, []] : [s, []];

    case "move":
      if (s.kind !== "results") return [s, []];

      return [{ ...s, active: (s.active + e.delta + s.items.length) % s.items.length }, []];

    case "hover":
      return s.kind === "results" ? [{ ...s, active: e.index }, []] : [s, []];

    case "close":
      return [IDLE, [{ type: "cancelTimer" }]];
  }
}
