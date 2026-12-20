import { ROOM_STORE, leaveCurrentRoom } from "../../store/room.store";
import { navigateTo } from "../../services/navigate";

export const messageOf = (e: unknown) => {
  return e instanceof Error ? e.message : "Something went wrong.";
};

export const isHost = () => {
  const r = ROOM_STORE.room.get();

  return r !== null && r.you === r.hostId;
};

export const leave = () => {
  leaveCurrentRoom();
  navigateTo("/cover");
};
