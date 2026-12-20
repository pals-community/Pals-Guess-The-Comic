import { roomStyles as s } from "./room-ui";
import { bound } from "../../ui/bound";

export const RoundChoice = ({
  n,
  selected,
  onPick,
}: {
  n: number;
  selected: () => number;
  onPick: (n: number) => void;
}) => {
  const isOn = () => {
    return selected() === n;
  };

  return (
    <button
      type="button"
      className={bound(() => {
        return isOn() ? `${s.choice} ${s.choiceOn}` : s.choice;
      })}
      aria-pressed={isOn}
      onClick={() => {
        return onPick(n);
      }}
    >
      {n} rounds
    </button>
  );
};
