import { ultraReplaceChildren } from "ultra-light-js";
import { ROOM_STORE } from "../../store/room.store";
import { roomStyles as s } from "./room-ui";
import { PlayerRow } from "./player-row";

export const RoomScoreboard = ({ showScores }: { showScores: boolean }) => {
  let rendered = "";

  const paintPlayers = ($list: HTMLElement) => {
    const r = ROOM_STORE.room.get();

    if (!r) return;
    const show = showScores && r.round?.phase !== "active";

    const players = show
      ? [...r.players].sort((a, b) => {
          return b.score - a.score;
        })
      : r.players;

    const top = show ? (players[0]?.score ?? 0) : 0;
    const showGain = show && r.status === "playing" && r.round?.phase === "ended";
    const signature = JSON.stringify([players, r.you, show, showGain]);

    if (signature === rendered) return;
    rendered = signature;

    ultraReplaceChildren(
      $list,
      ...players.map((p) => {
        return (
          <PlayerRow player={p} you={r.you} showScores={show} top={top} showGain={showGain} />
        );
      }),
    );
  };

  return (
    <ol
      className={s.list}
      trigger={[{ subscriber: ROOM_STORE.room.subscribe, triggerFunction: paintPlayers }]}
      onMount={[paintPlayers]}
    />
  );
};
