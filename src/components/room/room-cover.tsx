import { UltraActivity } from "ultra-light-js";
import { ROOM_FRAGMENTS, revealedCount, type IRoomRound } from "../../domain/multiplayer";
import { ROOM_STORE, serverNow } from "../../store/room.store";
import { CoverView } from "../cover-view/cover-view";
import { roomStyles as s, type Sub } from "./room-ui";

const readyRound = (): IRoomRound | null => {
  const round = ROOM_STORE.room.get()?.round;

  return round && round.phase !== "waiting" && round.image ? round : null;
};

const isNotReady = () => {
  return readyRound() === null;
};

const allTiles = () => {
  return new Set(
    Array.from({ length: ROOM_FRAGMENTS }, (_, i) => {
      return i;
    }),
  );
};

const revealed = () => {
  const round = readyRound();

  if (!round) return new Set<number>();
  if (round.phase === "ended") return allTiles();
  const elapsed = serverNow() - (round.startedAt ?? serverNow());

  return new Set(round.order?.slice(0, revealedCount(elapsed, ROOM_STORE.room.get()?.roundMs)));
};

const pickStatus = () => {
  const failure = ROOM_STORE.pickError.get();

  return failure ? `Couldn't get a cover. ${failure} Retrying…` : "Picking a cover…";
};

export const RoomCover = ({ tick }: { tick: Sub }) => {
  return (
    <CoverView
      src={() => {
        return readyRound()?.image ?? null;
      }}
      fragments={ROOM_FRAGMENTS}
      revealed={revealed}
      subscribers={[ROOM_STORE.room.subscribe, tick]}
      height="min(calc(100vh - 340px), 460px)"
      overlay={
        <UltraActivity
          component={
            <div role="status" className={s.overlay}>
              {pickStatus}
            </div>
          }
          mode={{ state: isNotReady, subscriber: [ROOM_STORE.room.subscribe] }}
        />
      }
    />
  );
};
