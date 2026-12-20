import { roomStyles as s } from "./room-ui";

export const RoomMessage = ({ text }: { text: string }) => {
  return (
    <div className={s.screen}>
      <p className={s.note}>{text}</p>
    </div>
  );
};
