import { ROOM_STORE } from "../../store/room.store";
import { roomStyles as s } from "./room-ui";
import { RoomHint } from "./room-hint";

export const RoomHints = () => {
  return (
    <dl className={s.hints}>
      <RoomHint
        label="Publisher"
        value={() => {
          return ROOM_STORE.room.get()?.round?.publisher ?? "";
        }}
      />
      <RoomHint
        label="Year"
        value={() => {
          return String(ROOM_STORE.room.get()?.round?.year ?? "");
        }}
      />
    </dl>
  );
};
