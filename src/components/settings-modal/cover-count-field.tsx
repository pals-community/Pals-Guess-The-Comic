import type { IUltraCompStateStateful } from "ultra-light-js";
import styles from "./settings-modal.module.css";
import { MAX_COVERS, MIN_COVERS } from "../../domain/constants";

export function CoverCountField({
  labelText,
  count,
  onCountChange,
}: {
  labelText: string;
  count: IUltraCompStateStateful<number>;
  onCountChange: (value: number) => void;
}) {
  const paintSlider = ($input: HTMLElement) => {
    const value = count.get();

    ($input as HTMLInputElement).value = String(value);
    const pct = ((value - MIN_COVERS) / (MAX_COVERS - MIN_COVERS)) * 100;

    $input.style.setProperty("--fill", `${pct}%`);
  };

  return (
    <label className={styles.field}>
      <div className={styles.fieldHead}>
        <span className={styles.fieldLabel}>{labelText}</span>
        <span className={styles.fieldValue} aria-live="polite">
          {count.get}
        </span>
      </div>
      <input
        type="range"
        min={MIN_COVERS}
        max={MAX_COVERS}
        step="1"
        className={styles.slider}
        onMount={[paintSlider]}
        trigger={[{ subscriber: count.subscribe, triggerFunction: paintSlider }]}
        onInput={(e) => {
          return onCountChange(Number(e.currentTarget.value));
        }}
      />
    </label>
  );
}
