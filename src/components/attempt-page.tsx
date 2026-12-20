import { ultraStyles } from "ultra-light-js";
import { AttemptButton } from "./attempt-button";
import { GAME_STORE, activeBoard, isOver } from "../store/game.store";
import { TOTAL_GUESSES } from "../domain/constants";
import { SkipIcon } from "../ui/icons";
import { Button } from "./button/button";
import { bound } from "../ui/bound";

export const styles = ultraStyles(`
  .container {
    display: flex;
    flex-direction: column;
    width: 100%;
    align-items: center;
    gap: 10px;
  }
  .buttons {
    display: flex;
    width: 100%;
    align-items: center;
    gap: 6px;
  }
  .skip {
    flex: none;
    margin-left: 6px;
  }
  .message {
    margin: 0;
    font-size: .95rem;
    text-align: center;
    color: #fff;
  }
  .won {
    color: var(--ff-gold);
    font-weight: bold;
    text-transform: uppercase;
  }
  .lost {
    color: var(--ff-red-hi);
    font-weight: bold;
  }
`);

export function AttemptPages() {
  const remainingText = () => {
    const status = GAME_STORE.status.get();

    if (status === "won") return "Got it.";
    if (status === "lost") return `Out of guesses. It was ${activeBoard().secret}`;
    const left = TOTAL_GUESSES - GAME_STORE.guesses.get();

    return `${left} guess${left === 1 ? "" : "es"} left`;
  };

  const remainingClasses = () => {
    const status = GAME_STORE.status.get();

    return [styles.message, status === "won" && styles.won, status === "lost" && styles.lost]
      .filter(Boolean)
      .join(" ");
  };

  return (
    <div className={styles.container}>
      <div className={styles.buttons}>
        {Array.from({ length: TOTAL_GUESSES }, (_, l) => {
          return <AttemptButton l={l + 1} />;
        })}
        <Button
          label="Skip"
          iconAfter={<SkipIcon />}
          className={[styles.skip]}
          onClick={GAME_STORE.skip}
          disabled={isOver}
        />
      </div>

      <p role="status" aria-live="polite" className={bound(remainingClasses)}>
        {remainingText}
      </p>
    </div>
  );
}
