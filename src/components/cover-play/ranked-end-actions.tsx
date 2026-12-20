import { Button } from "../button/button";
import { OverOnly, actionStyles } from "./over-only";

export const RankedEndActions = ({
  onContinue,
  last,
}: {
  onContinue: () => void;
  last: boolean;
}) => {
  return (
    <OverOnly className={actionStyles.actions}>
      <Button label={last ? "See results" : "Next cover"} onClick={onContinue} />
    </OverOnly>
  );
};
