import { ultraReplaceChildren } from "ultra-light-js";
import { RoomFinal } from "../components/room/room-final";
import { RoomLobby } from "../components/room/room-lobby";
import { RoomMessage } from "../components/room/room-message";
import { RoomPlay } from "../components/room/room-play";
import { roomStyles as s } from "../components/room/room-ui";
import { ROOM_STORE, leaveCurrentRoom, resumeRoom } from "../store/room.store";
import { navigateTo } from "../services/navigate";

const viewFor = (key: string) => {
  if (key === "lobby") return <RoomLobby />;
  if (key === "playing") return <RoomPlay />;
  if (key === "finished") return <RoomFinal />;
  return <RoomMessage text="Connecting to the room..." />;
};

export function RoomMatchPage() {
  
  let key = "";

  const paintView = ($root: HTMLElement) => {

    const r = ROOM_STORE.room.get();
    if (!r && ROOM_STORE.status.get() === "idle") {
      navigateTo("/cover/room");
      return;
    }

    const next = r ? r.status : "connecting";

    if (next === key) return;
    key = next;
    
    ultraReplaceChildren($root, viewFor(next));

  };

  return (
    <div
      className={["mode-screen", "room-screen", s.screen]}
      trigger={[
        {
          subscriber: [ROOM_STORE.room.subscribe, ROOM_STORE.status.subscribe],
          triggerFunction: paintView,
        },
      ]}
      onMount={[
        () => {
          resumeRoom();

          return leaveCurrentRoom;
        },
        paintView,
      ]}
    />
  );
}
