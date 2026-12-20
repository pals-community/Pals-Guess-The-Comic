import type { Direction } from "../../domain/title-feedback";
import { CheckIcon, CrossIcon } from "../../ui/icons";
import { roomStyles as s } from "./room-ui";
import { verdictOf } from "./verdict-of";

const ARROWS: Record<string, string> = { higher: " ↑", lower: " ↓" };

export const FeedbackChip = ({ label, state }: { label: string; state: Direction | "wrong" }) => {
  return (
    <span className={[s.chip, state === "match" ? s.chipOk : s.chipBad]}>
      {state === "match" ? (
        <CheckIcon size={12} color="#fff" />
      ) : (
        <CrossIcon size={12} color="#fff" />
      )}
      <span aria-hidden="true">
        {label}
        {ARROWS[state]}
      </span>
      <span className="sr-only">
        {label} {verdictOf(state)}
      </span>
    </span>
  );
};
