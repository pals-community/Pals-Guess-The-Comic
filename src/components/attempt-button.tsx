import { ultraStyles } from "ultra-light-js";
import { GAME_STORE, GameStatus } from "../store/game.store";
import { bound } from "../ui/bound";

export const attemptStyles = ultraStyles(`
  .attemptNumber {
    flex: 1 1 0;
    min-width: 0;
    height: 44px;
    padding: 0;
    font-family: var(--display-face);
    font-size: 1.7rem;
    font-weight: 700;
    color: #fff;
    text-shadow: var(--text-shadow);
    background: var(--ff-gradient-dark);
    border: 3px solid #fff;
    border-radius: 4px;
    box-shadow: 0 1px 12px 1px rgba(0, 0, 0, 0.48);
  }
  .locked {
    color: rgba(255, 255, 255, 0.4);
    background: rgba(0, 0, 0, 0.35);
    border-color: rgba(255, 255, 255, 0.35);
    box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.4);
    text-shadow: none;
  }
  .used {
    color: var(--ff-red-hi);
    background: rgba(210, 26, 26, 0.18);
    border-color: var(--ff-red);
    text-decoration: line-through;
    text-decoration-thickness: 2px;
  }
  .solved {
    color: var(--ff-navy);
    background: var(--ff-gold);
    border-color: #fff;
    text-shadow: none;
    box-shadow: 0 0 16px rgba(255, 215, 0, 0.6);
  }
  .active {
    border-color: var(--ff-gold);
    box-shadow: 0 0 16px rgba(255, 215, 0, 0.55), 0 1px 12px 1px rgba(0, 0, 0, 0.48);
    text-decoration: none;
  }
`);

export const stateClasses: Record<ButtonState, string | undefined> = {
  locked: attemptStyles.locked,
  used: attemptStyles.used,
  solved: attemptStyles.solved,
  open: undefined,
};

export type ButtonState = "locked" | "used" | "solved" | "open";

export function buttonState(l: number, guesses: number, status: GameStatus): ButtonState {
  if (l > guesses + 1) return "locked";
  if (status === "won" && l === guesses) return "solved";
  if (l <= guesses) return "used";

  return "open";
}

export function AttemptButton({ l }: { l: number }) {
  const state = () => {
    return buttonState(l, GAME_STORE.guesses.get(), GAME_STORE.status.get());
  };

  const isCurrent = () => {
    return GAME_STORE.currentGuess.get() === l;
  };

  const classes = () => {
    return [attemptStyles.attemptNumber, stateClasses[state()], isCurrent() && attemptStyles.active]
      .filter(Boolean)
      .join(" ");
  };

  const onClick = () => {
    GAME_STORE.viewHint(l);
  };

  return (
    <button
      type="button"
      className={bound(classes)}
      disabled={() => {
        return state() === "locked";
      }}
      aria-label={`Hint ${l}`}
      aria-pressed={isCurrent}
      onClick={onClick}
    >
      {l}
    </button>
  );
}
