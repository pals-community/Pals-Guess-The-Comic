import { GAME_STORE } from "../store/game.store";
import { navigateTo } from "../services/navigate";
import { GameView } from "../components/game-view";

export function PlayPage() {
  
  if (!GAME_STORE.board.get()) {
    queueMicrotask(() => {
      return navigateTo("/");
    });
    return <div />;
  }

  return <GameView />;

}
