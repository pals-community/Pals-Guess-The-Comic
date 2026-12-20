import { ultraStyles } from "ultra-light-js";
import { GAME_STORE } from "../../store/game.store";
import { RANKED_COVERS, rankedIndex, rankedTotal } from "../../store/ranked.store";

const styles = ultraStyles(`
  .scoreBoard {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 10px 16px;
    border: 2px solid var(--ff-gold);
    border-radius: 12px;
    background: rgba(0,0,0,.35);
    color: var(--ff-gold);
    font-family: var(--display-face);
    font-weight: 700;
    font-size: 1rem;
  }
`);

export const RankedProgress = () => {
  const paintScore = ($e: HTMLElement) => {
    $e.firstElementChild!.textContent = `Cover ${rankedIndex() + 1} of ${RANKED_COVERS}`;
    $e.lastElementChild!.firstElementChild!.textContent = String(rankedTotal());
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={styles.scoreBoard}
      onMount={[paintScore]}
      trigger={[{ subscriber: GAME_STORE.status.subscribe, triggerFunction: paintScore }]}
    >
      <p style="margin:0;font-size:.85rem;color:#fff" />
      <p style="margin:0;font-size:2.2rem;line-height:1.1">
        <span /> pts
      </p>
    </div>
  );
};
