import { Button } from "../button/button";
import { leave } from "./room-parts";
import { RoomScoreboard } from "./room-scoreboard";
import { Panel, roomStyles as s } from "./room-ui";
import { RoomFinalHeading } from "./room-final-heading";

export const RoomFinal = () => {
  return (
    <div className={[s.screen, "room-final"]}>
      <Panel title={<RoomFinalHeading />}>
        <RoomScoreboard showScores />
      </Panel>
      <Button label="Back to menu" variant="ghost" fullWidth onClick={leave} />
    </div>
  );
};
