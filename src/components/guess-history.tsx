import { ultraReplaceChildren, ultraStyles } from "ultra-light-js";
import { GAME_STORE } from "../store/game.store";
import { TOTAL_GUESSES } from "../domain/constants";
import { HistoryEmptyRow } from "./history-empty-row";
import { HistoryEntryRow } from "./history-entry-row";

const styles = ultraStyles(`
  .list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 4px;
  }
`);

export function GuessHistory() {
  let rendered = 0;

  const paintHistory = ($list: HTMLElement) => {
    const entries = GAME_STORE.history.get();
    const fresh = entries.length > rendered ? entries.length - 1 : -1;

    rendered = entries.length;

    ultraReplaceChildren(
      $list,
      ...Array.from({ length: TOTAL_GUESSES }, (_, i) => {
        const entry = entries[i];

        return entry ? (
          <HistoryEntryRow entry={entry} fresh={i === fresh} />
        ) : (
          <HistoryEmptyRow position={i + 1} />
        );
      }),
    );
  };

  return (
    <div
      className={styles.list}
      trigger={[{ subscriber: GAME_STORE.history.subscribe, triggerFunction: paintHistory }]}
      onMount={[paintHistory]}
    />
  );
}
