import { ultraState, ultraStyles } from "ultra-light-js";
import { bound } from "../ui/bound";

const styles = ultraStyles(`
  .root {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 0;
    background: none;
    border: none;
    color: #fff;
    font-size: 1.05rem;
    white-space: nowrap;
    cursor: pointer;
  }
  .box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    font-size: 1.1rem;
    font-weight: 700;
    color: #fff;
    background: var(--ff-panel-blue);
    border: 1px solid #000;
    border-radius: var(--radius);
  }
  .boxOn {
    background: var(--ff-gradient-dark);
  }
`);

export type CheckboxOptions = {
  id?: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export const Checkbox = ({ id, label, checked, onChange }: CheckboxOptions) => {
  const [isChecked, setChecked] = ultraState(checked);

  return (
    <button
      type="button"
      role="checkbox"
      id={id}
      className={styles.root}
      aria-checked={isChecked}
      onClick={() => {
        setChecked(!isChecked());
        onChange(isChecked());
      }}
    >
      <span
        aria-hidden="true"
        className={bound(() => {
          return isChecked() ? `${styles.box} ${styles.boxOn}` : styles.box;
        })}
      >
        {() => {
          return isChecked() ? "✓" : "";
        }}
      </span>
      <span>{label}</span>
    </button>
  );
};
