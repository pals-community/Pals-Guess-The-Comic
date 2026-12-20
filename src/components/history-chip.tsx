import { ultraStyles } from "ultra-light-js";
import type { Direction } from "../domain/title-feedback";

const styles = ultraStyles(`
  .chip {
    flex: none;
    padding: 2px 6px;
    font-size: .75rem;
    border-radius: 4px;
    white-space: nowrap;
  }
  .chipOk {
    background: rgba(46, 160, 67, 0.75);
  }
  .chipBad {
    background: rgba(200, 40, 40, 0.75);
  }
`);

const ARROWS: Record<string, string> = { higher: " ↑", lower: " ↓" };

export const HistoryChip = ({ label, state }: { label: string; state: Direction | "wrong" }) => {
  return (
    <span className={[styles.chip, state === "match" ? styles.chipOk : styles.chipBad]}>
      {label}
      {ARROWS[state]}
    </span>
  );
};
