import { ultraStyles } from "ultra-light-js";
import { bound } from "../../ui/bound";

const styles = ultraStyles(`
  .choice {
    position: relative;
    flex: 1;
    height: 50px;
    overflow: hidden;
    font-size: 1.05rem;
    color: var(--ff-navy);
    background: var(--ff-panel-blue);
    border: 1px solid #000;
    border-radius: var(--radius);
    transition: color 0.25s ease;
  }
  .choiceOn {
    color: #fff;
  }
  .fill {
    position: absolute;
    inset: 0;
    background: var(--ff-gradient-dark);
    transition: opacity 0.25s ease;
  }
  .choiceLabel {
    position: relative;
  }
`);

export interface IChoice {
  value: string;
  text: string;
}

export function ChoiceButton({
  option,
  selected,
  onPick,
}: {
  option: IChoice;
  selected: () => string;
  onPick: (value: string) => void;
}) {
  const isOn = () => {
    return selected() === option.value;
  };

  return (
    <button
      type="button"
      className={bound(() => {
        return isOn() ? `${styles.choice} ${styles.choiceOn}` : styles.choice;
      })}
      aria-pressed={isOn}
      onClick={() => {
        return onPick(option.value);
      }}
    >
      <span
        className={styles.fill}
        style={bound(() => {
          return `opacity:${isOn() ? "1" : "0"}`;
        })}
      />
      <span className={styles.choiceLabel}>{option.text}</span>
    </button>
  );
}
