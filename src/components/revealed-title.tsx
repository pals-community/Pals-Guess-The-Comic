import { ultraStyles } from "ultra-light-js";
import { GAME_STORE } from "../store/game.store";

const styles = ultraStyles(`
  .reveal {
    margin: 0;
    text-align: center;
    font-family: var(--display-face);
    font-size: 1.3rem;
    font-weight: 700;
    color: var(--ff-gold);
  }
`);

export function RevealedTitle() {
  
  const lostBoard = () => {
    const board = GAME_STORE.board.get();
    return GAME_STORE.status.get() === "lost" ? board : null;
  };

  return (
    <p
      role="status"
      aria-live="polite"
      hidden={() => {
        return !lostBoard();
      }}
      className={styles.reveal}
    >
      {() => {
        const board = lostBoard();

        return board ? `The comic was: ${board.secret}` : "";
      }}
    </p>
  );
}
