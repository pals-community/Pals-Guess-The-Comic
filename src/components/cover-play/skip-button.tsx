import { SkipIcon } from "../../ui/icons";
import { GAME_STORE, isOver } from "../../store/game.store";
import { Button } from "../button/button";

export const SkipButton = () => {
  return (
    <Button
      label="Skip"
      iconAfter={<SkipIcon />}
      onClick={() => {
        return GAME_STORE.skip();
      }}
      disabled={isOver}
    />
  );
};
