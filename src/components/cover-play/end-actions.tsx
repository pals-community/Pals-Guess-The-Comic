import { Button } from "../button/button";
import { navigateTo } from "../../services/navigate";
import { OverOnly, actionStyles } from "./over-only";

export const EndActions = ({ onReplay }: { onReplay: () => void }) => {
  return (
    <OverOnly className={actionStyles.actions}>
      <Button label="Play again" onClick={onReplay} />
      <Button
        label="Change year or wiki"
        onClick={() => {
          return navigateTo("/cover");
        }}
      />
    </OverOnly>
  );
};
