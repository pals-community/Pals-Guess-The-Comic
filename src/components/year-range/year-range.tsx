import { ultraState } from "ultra-light-js";
import { COVER_MIN_YEAR } from "../../domain/constants";
import styles from "./year-range.module.css";
import { bound } from "../../ui/bound";

interface IYearRangeProps {
  from: number;
  to: number;
  onChange: (from: number, to: number) => void;
}

export function YearRange({ from, to, onChange }: IYearRangeProps) {
  const max = new Date().getFullYear();
  const [getRange, setRange, subscribeRange] = ultraState({ from, to });

  const position = (year: number) => {
    return (year - COVER_MIN_YEAR) / (max - COVER_MIN_YEAR);
  };

  const paintFromHandle = ($input: HTMLElement) => {
    ($input as HTMLInputElement).value = String(getRange().from);
  };

  const paintToHandle = ($input: HTMLElement) => {
    ($input as HTMLInputElement).value = String(getRange().to);
  };

  const commit = (next: { from: number; to: number }) => {
    setRange(next);
    onChange(next.from, next.to);
  };

  const onFromInput = (e: Event) => {
    const range = getRange();
    const value = Number((e.currentTarget as HTMLInputElement).value);

    commit({ from: Math.min(value, range.to), to: range.to });
  };

  const onToInput = (e: Event) => {
    const range = getRange();
    const value = Number((e.currentTarget as HTMLInputElement).value);

    commit({ from: range.from, to: Math.max(value, range.from) });
  };

  return (
    <div role="group" aria-label="Year range" className={styles.range}>
      <div className={styles.values}>
        <span className={styles.value}>
          From{" "}
          <strong>
            {() => {
              return getRange().from;
            }}
          </strong>
        </span>
        <span className={styles.value}>
          To{" "}
          <strong>
            {() => {
              return getRange().to;
            }}
          </strong>
        </span>
      </div>
      <div
        className={bound(() => {
          const onTop = position(getRange().from) > 0.5;

          return onTop ? `${styles.track} ${styles.fromOnTop}` : styles.track;
        })}
        style={bound(() => {
          const range = getRange();

          return `--from:${position(range.from)};--to:${position(range.to)}`;
        })}
      >
        <input
          type="range"
          aria-label="From year"
          min={COVER_MIN_YEAR}
          max={max}
          step="1"
          value={from}
          className={styles.from}
          onInput={onFromInput}
          trigger={[{ subscriber: subscribeRange, triggerFunction: paintFromHandle }]}
          onMount={[paintFromHandle]}
        />
        <input
          type="range"
          aria-label="To year"
          min={COVER_MIN_YEAR}
          max={max}
          step="1"
          value={to}
          onInput={onToInput}
          trigger={[{ subscriber: subscribeRange, triggerFunction: paintToHandle }]}
          onMount={[paintToHandle]}
        />
      </div>
    </div>
  );
}
