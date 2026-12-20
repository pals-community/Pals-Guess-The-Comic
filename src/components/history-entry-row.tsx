import { ultraStyles } from "ultra-light-js";
import type { IHistoryEntry } from "../store/game.store";
import { CheckIcon, CrossIcon } from "../ui/icons";
import { HistoryChip } from "./history-chip";
import { rowStyles } from "./history-empty-row";

const styles = ultraStyles(`
  .text {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .chips {
    flex-basis: 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding-left: 30px;
  }
  .skipped {
    color: rgba(255, 255, 255, 0.7);
    font-style: italic;
  }
  .right {
    color: var(--ff-gold);
    background: rgba(255, 215, 0, 0.12);
    border-color: var(--ff-gold);
    box-shadow: 0 0 12px rgba(255, 215, 0, 0.35);
  }
`);

export const HistoryEntryRow = ({ entry, fresh }: { entry: IHistoryEntry; fresh: boolean }) => {
  const feedback = entry.feedback;

  return (
    <div
      className={[
        rowStyles.row,
        entry.kind === "correct" ? styles.right : "",
        entry.kind === "skip" ? styles.skipped : "",
        fresh ? "rise" : "",
      ]}
    >
      {entry.kind === "correct" ? <CheckIcon size={20} /> : <CrossIcon size={20} />}
      <span className={styles.text}>{entry.text}</span>
      {feedback ? (
        <div className={styles.chips}>
          <HistoryChip label="Series" state={feedback.series ? "match" : "wrong"} />
          {feedback.volume ? <HistoryChip label="Vol" state={feedback.volume} /> : null}
          {feedback.issue ? <HistoryChip label="Issue" state={feedback.issue} /> : null}
        </div>
      ) : null}
    </div>
  );
};
