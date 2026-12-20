import { RoomEntry } from "../components/room/room-entry";
import { roomStyles as s } from "../components/room/room-ui";
import { ROOM_STORE, resumeRoom } from "../store/room.store";
import { navigateTo } from "../services/navigate";

const paintRedirect = () => {
  if (ROOM_STORE.room.get() || ROOM_STORE.status.get() !== "idle") {
    navigateTo("/cover/room/play");
  }
};

export function RoomPage() {
  return (
    <div
      className={["mode-screen", "room-screen", s.screen]}
      trigger={[
        {
          subscriber: [ROOM_STORE.room.subscribe, ROOM_STORE.status.subscribe],
          triggerFunction: paintRedirect,
        },
      ]}
      onMount={[
        () => {
          resumeRoom();
        },
        paintRedirect,
      ]}
    >
      <RoomEntry />
    </div>
  );
}
