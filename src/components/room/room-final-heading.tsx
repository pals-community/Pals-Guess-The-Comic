import { ROOM_STORE } from "../../store/room.store";
import { roomStyles as s } from "./room-ui";

export const RoomFinalHeading = () => {
  const heading = () => {
    const players = ROOM_STORE.room.get()?.players ?? [];

    const top = players.reduce<(typeof players)[number] | undefined>((best, p) => {
      return !best || p.score > best.score ? p : best;
    }, undefined);

    return top && top.score > 0 ? `${top.nickname} wins!` : "Final scoreboard";
  };

  return <h2 className={s.heading}>{heading}</h2>;
};
