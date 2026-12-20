import type { Direction } from "../../domain/title-feedback";

export const verdictOf = (state: Direction | "wrong") => {
  if (state === "match") return "correct";

  return state === "wrong" ? "wrong" : `too ${state === "higher" ? "low" : "high"}`;
};
