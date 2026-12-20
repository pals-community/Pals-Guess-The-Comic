import { ultraStyles } from "ultra-light-js";
import { PagePanel } from "./page-panel";
import { AttemptPages } from "./attempt-page";
import { Guesser } from "./guesser";
import { GuessHistory } from "./guess-history";
import { Button } from "./button/button";
import { GAME_STORE } from "../store/game.store";
import { RevealedTitle } from "./revealed-title";

const styles = ultraStyles(`
  .game {
    display: flex;
    flex-direction: column;
    gap: 18px;
    width: 100%;
  }
  .panelColumn {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
  }
`);

export function GameView() {
  return (
    <div className={["game-board", styles.game]}>
      <div className={styles.panelColumn}>
        <PagePanel />
        <RevealedTitle />
      </div>
      <AttemptPages />
      <Guesser />
      <GuessHistory />
      <Button
        label="New game"
        onClick={() => {
          GAME_STORE.newGame();
        }}
      />
    </div>
  );
}
