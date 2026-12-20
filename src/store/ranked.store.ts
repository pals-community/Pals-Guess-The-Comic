export const RANKED_COVERS = 10;

export const RANKED_POINTS = [100, 80, 60, 40, 20, 10];

export const RANKED_MAX_SCORE = RANKED_COVERS * RANKED_POINTS[0];

type RankedRun =
  | { kind: "off" }
  | { kind: "playing"; index: number; points: number[]; scored: boolean }
  | { kind: "summary"; points: number[] };

let run: RankedRun = { kind: "off" };

const pointsOf = (r: RankedRun) => {
  return r.kind === "off" ? [] : r.points;
};

export const isRankedActive = () => {
  return run.kind !== "off";
};

export const isRankedSummary = () => {
  return run.kind === "summary";
};

export const rankedIndex = () => {
  return run.kind === "playing" ? run.index : 0;
};

export const rankedTotal = () => {
  return pointsOf(run).reduce((sum, p) => {
    return sum + p;
  }, 0);
};

export const isLastRankedCover = () => {
  return run.kind === "playing" && run.index === RANKED_COVERS - 1;
};

export function endRankedRun() {
  run = { kind: "off" };
}

export function startRankedRun() {
  run = { kind: "playing", index: 0, points: [], scored: false };
}

export function recordRankedCover(won: boolean, guesses: number) {
  if (run.kind !== "playing" || run.scored) return;
  run.points.push(won ? (RANKED_POINTS[guesses - 1] ?? 0) : 0);
  run.scored = true;
}

export function advanceRankedRun(): "next" | "summary" {
  if (run.kind !== "playing") return "summary";

  if (isLastRankedCover()) {
    run = { kind: "summary", points: run.points };

    return "summary";
  }

  run = { kind: "playing", index: run.index + 1, points: run.points, scored: false };

  return "next";
}
