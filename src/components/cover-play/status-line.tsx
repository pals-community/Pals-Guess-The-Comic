import { ultraStyles } from "ultra-light-js";
import { TOTAL_GUESSES } from "../../domain/constants";
import { GAME_STORE } from "../../store/game.store";

const styles = ultraStyles(`
  .status {
    margin: 0;
    text-align: center;
    color: #fff;
    font-size: .95rem;
  }
`);

function statusMessage() {
  const status = GAME_STORE.status.get();
  const left = TOTAL_GUESSES - GAME_STORE.guesses.get();

  if (status === "won") return "Got it.";
  if (status === "lost") return "Out of guesses.";

  return `${left} guess${left === 1 ? "" : "es"} left`;
}

export const StatusLine = () => {
  return (
    <p role="status" aria-live="polite" className={styles.status}>
      {statusMessage}
    </p>
  );
};
