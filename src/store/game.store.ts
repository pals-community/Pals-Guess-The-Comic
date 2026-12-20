import { ultraCompState, type IUltraCompStateStateful } from "ultra-light-js";
import { TOTAL_GUESSES } from "../domain/constants";
import { IBoard } from "../domain/types";
import { revokeBoard } from "../domain/board-dto";
import { compareTitles, normalize, type ITitleFeedback } from "../domain/title-feedback";
import { recordRankedCover } from "./ranked.store";
import { navigateTo } from "../services/navigate";

export type GameStatus = "playing" | "won" | "lost";

export const isOver = () => {
  return GAME_STORE.status.get() !== "playing";
};

export type HistoryKind = "correct" | "wrong" | "skip";

export interface IHistoryEntry {
  kind: HistoryKind;
  text: string;
  feedback?: ITitleFeedback;
}

interface IGameStore {
  board: IUltraCompStateStateful<IBoard | null>;
  currentGuess: IUltraCompStateStateful<number>;
  guesses: IUltraCompStateStateful<number>;
  status: IUltraCompStateStateful<GameStatus>;
  history: IUltraCompStateStateful<IHistoryEntry[]>;
}

const requireBoard = (b: IBoard | null): IBoard => {
  if (!b) throw new Error("No active board");

  return b;
};

export const activeBoard = () => {
  return requireBoard(GAME_STORE.board.get());
};

export const GAME_STORE = ultraCompState({
  board: null as IBoard | null,
  currentGuess: 1,
  guesses: 0,
  status: "playing" as GameStatus,
  history: [] as IHistoryEntry[],

  applyOutcome: (
    comp: IGameStore,
    kind: HistoryKind,
    text: string,
    feedback?: ITitleFeedback | null,
  ) => {
    if (comp.status.get() !== "playing") return;
    const entry: IHistoryEntry = feedback ? { kind, text, feedback } : { kind, text };
    const history = [...comp.history.get(), entry];
    const used = history.length;

    const status: GameStatus =
      kind === "correct" ? "won" : used >= TOTAL_GUESSES ? "lost" : "playing";

    if (status !== "playing") recordRankedCover(status === "won", used);
    comp.history.set(history);
    comp.guesses.set(used);
    comp.status.set(status);
    if (status === "lost") comp.currentGuess.set(TOTAL_GUESSES);
    else if (status === "playing") comp.currentGuess.set(used + 1);
  },

  viewHint: (comp: IGameStore, n: number) => {
    const max = Math.min(comp.guesses.get() + 1, TOTAL_GUESSES);

    comp.currentGuess.set(Math.min(Math.max(1, Math.round(n)), max));
  },

  skip: (comp: IGameStore & { applyOutcome: (kind: HistoryKind, text: string) => void }) => {
    comp.applyOutcome("skip", "Skipped!");
  },

  submit: (
    comp: IGameStore & {
      applyOutcome: (kind: HistoryKind, text: string, feedback?: ITitleFeedback | null) => void;
    },
    text: string,
  ): boolean => {
    if (comp.status.get() !== "playing" || !normalize(text)) return false;
    const { secret, feedback: feedbackOn } = requireBoard(comp.board.get());
    const correct = normalize(text) === normalize(secret);
    const feedback = correct || !feedbackOn ? null : compareTitles(text, secret);

    comp.applyOutcome(correct ? "correct" : "wrong", text.trim(), feedback);

    return correct;
  },

  reset: (comp: IGameStore) => {
    comp.history.set([]);
    comp.guesses.set(0);
    comp.currentGuess.set(1);
    comp.status.set("playing");
  },

  setBoard: (comp: IGameStore & { reset: () => void }, board: IBoard | null) => {
    const prev = comp.board.get();

    if (prev) revokeBoard(prev);
    comp.reset();
    comp.board.set(board);
  },

  startBoard: (comp: IGameStore & { setBoard: (board: IBoard | null) => void }, board: IBoard) => {
    comp.setBoard(board);
    navigateTo("/play");
  },

  newGame: (comp: IGameStore & { setBoard: (board: IBoard | null) => void }) => {
    comp.setBoard(null);
    navigateTo("/");
  },
});
