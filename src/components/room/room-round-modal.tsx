import { UltraActivity } from "ultra-light-js";
import { ROOM_STORE, nextRound } from "../../store/room.store";
import { Button, setButtonDisabled } from "../button/button";
import { isHost } from "./room-parts";
import { RoomScoreboard } from "./room-scoreboard";
import styles from "./room-round-modal.module.css";

const room = [ROOM_STORE.room.subscribe];

const isRoundOver = () => {
  const r = ROOM_STORE.room.get();

  return r?.status === "playing" && r.round?.phase === "ended";
};

export const RoomRoundModal = ({ focusAfter }: { focusAfter: () => HTMLElement }) => {
  const answer = () => {
    return ROOM_STORE.room.get()?.round?.reveal?.title ?? "";
  };

  const winnerText = () => {
    const reveal = ROOM_STORE.room.get()?.round?.reveal;

    if (!reveal) return "";

    return reveal.winner ? `${reveal.winner.nickname} got it first.` : "Nobody got it.";
  };

  const nextLabel = () => {
    const r = ROOM_STORE.room.get();
    const last = r?.round ? r.round.index + 1 >= r.rounds : false;

    return last ? "Final results" : "Next round";
  };

  const $next = (
    <UltraActivity
      component={
        <Button
          size="lg"
          fullWidth
          label={nextLabel}
          onClick={async (e) => {
            const $b = e.currentTarget as HTMLElement;

            setButtonDisabled($b, true);

            try {
              await nextRound();
            } finally {
              setButtonDisabled($b, false);
            }
          }}
        />
      }
      mode={{ state: isHost, subscriber: room }}
    />
  );

  let wasOpen = false;

  const paintFocus = ($dialog: HTMLElement) => {
    const open = isRoundOver();

    if (open === wasOpen) return;
    wasOpen = open;

    queueMicrotask(() => {
      for (const $sibling of $dialog.parentElement?.children ?? []) {
        if ($sibling !== $dialog) ($sibling as HTMLElement).inert = open;
      }

      if (!open) {
        focusAfter().focus();

        return;
      }

      $next.focus();
      if (document.activeElement !== $next) $dialog.focus();
    });
  };

  return (
    <UltraActivity
      component={
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="round-answer"
          aria-describedby="round-winner"
          tabIndex="-1"
          className={styles.backdrop}
          trigger={[{ subscriber: room, triggerFunction: paintFocus }]}
          onMount={[paintFocus]}
        />
      }
      type="display"
      mode={{ state: isRoundOver, subscriber: room }}
    >
      <div className={styles.card}>
        <h2 id="round-answer" className={styles.answer}>
          {answer}
        </h2>
        <p id="round-winner" className={styles.winner}>
          {winnerText}
        </p>
        <RoomScoreboard showScores />
        {$next}
        <UltraActivity
          component={<p className={styles.waiting}>Waiting for the host…</p>}
          mode={{
            state: () => {
              return !isHost();
            },
            subscriber: room,
          }}
        />
      </div>
    </UltraActivity>
  );
};
