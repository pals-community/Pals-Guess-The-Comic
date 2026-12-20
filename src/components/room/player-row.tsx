import type { IRoomPlayer } from "../../domain/multiplayer";
import { roomStyles as s } from "./room-ui";

interface IPlayerRowProps {
  player: IRoomPlayer;
  you: string;
  showScores: boolean;
  top: number;
  showGain: boolean;
}

export const PlayerRow = ({ player: p, you, showScores, top, showGain }: IPlayerRowProps) => {
  return (
    <li
      className={[
        s.item,
        p.id === you ? s.itemMe : "",
        p.gone ? s.itemGone : "",
        top > 0 && p.score === top ? s.itemFirst : "",
      ]}
    >
      <span className={s.name}>{p.nickname}</span>
      {showGain ? <span className={s.gain}>{p.gained > 0 ? `+${p.gained}` : ""}</span> : null}
      {p.host ? <span className={s.tag}>Host</span> : null}
      {p.gone ? <span className={s.tag}>Away</span> : null}
      {showScores ? <span className={s.score}>{p.score}</span> : null}
    </li>
  );
};
