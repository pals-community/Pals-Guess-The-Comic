import {
  COVER_DEFAULT_YEAR,
  COVER_FRAGMENTS_DEFAULT,
  COVER_HIDDEN_FRAGMENT,
  COVER_MIN_YEAR,
} from "../domain/constants";
import type { CoverWikiId, ICoverIssue } from "../domain/types";
import { GAME_STORE } from "./game.store";
import { endRankedRun, isRankedActive } from "./ranked.store";

export type Mode = "none" | "custom" | "cover";

export type CoverStage = "configuring" | "playing";

let mode: Mode = "none";

export const currentMode = () => {
  return mode;
};

export function enterMode(next: Mode) {
  if (mode === next) return;
  if (mode !== "none") discardRound();
  endRankedRun();
  mode = next;
}

export const COVER_SETUP: {
  wiki: CoverWikiId;
  year: number;
  fragments: number;
  stage: CoverStage;
  randomYear: boolean;
  yearFrom: number;
  yearTo: number;
} = {
  wiki: "dc",
  year: COVER_DEFAULT_YEAR,
  randomYear: false,
  yearFrom: COVER_MIN_YEAR,
  yearTo: new Date().getFullYear(),
  fragments: COVER_FRAGMENTS_DEFAULT,
  stage: "configuring",
};

let current: { issue: ICoverIssue; order: number[]; fragments: number } | null = null;

export const currentIssue = () => {
  return current?.issue ?? null;
};

export const currentFragmentCount = () => {
  return current?.fragments ?? COVER_SETUP.fragments;
};

function shuffledAllowedFragments(count: number): number[] {
  const order = Array.from({ length: count }, (_, i) => {
    return i;
  }).filter((i) => {
    return i !== COVER_HIDDEN_FRAGMENT;
  });

  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [order[i], order[j]] = [order[j], order[i]];
  }

  return order;
}

export function beginCoverRound(issue: ICoverIssue) {
  if (mode !== "cover") throw new Error("Cover round started outside cover mode");
  const fragments = isRankedActive() ? COVER_FRAGMENTS_DEFAULT : COVER_SETUP.fragments;

  current = { issue, order: shuffledAllowedFragments(fragments), fragments };

  GAME_STORE.setBoard({
    id: crypto.randomUUID(),
    hints: [],
    secret: issue.title,
    wiki: issue.wiki,
    feedback: true,
  });
}

export function discardRound() {
  current = null;
  if (GAME_STORE.board.get()) GAME_STORE.setBoard(null);
}

export function revealedFragments(guesses: number, over: boolean): Set<number> {
  if (!current) return new Set();
  if (over)
    return new Set(
      Array.from({ length: current.fragments }, (_, i) => {
        return i;
      }),
    );

  return new Set(current.order.slice(0, Math.min(guesses + 1, current.fragments - 1)));
}
