import { roomStyles as s } from "./room-ui";

export const RoomHint = ({ label, value }: { label: string; value: () => string }) => {
  return (
    <div className={s.hint}>
      <dt className={s.hintLabel}>{label}</dt>
      <dd className={s.hintValue}>{value}</dd>
    </div>
  );
};
