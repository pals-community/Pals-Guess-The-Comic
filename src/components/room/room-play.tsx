import { UltraActivity, ultraState } from "ultra-light-js";
import { ROOM_ROUND_MS, type IRoomRound } from "../../domain/multiplayer";
import { ROOM_STORE, hasWonRound, serverNow, submitRoomGuess } from "../../store/room.store";
import { Button, setButtonDisabled } from "../button/button";
import { RoomCover } from "./room-cover";
import { RoomFeed } from "./room-feed";
import { RoomHints } from "./room-hints";
import { messageOf } from "./room-parts";
import { RoomRoundModal } from "./room-round-modal";
import { roomStyles as s } from "./room-ui";

const TICK_MS = 250;

const currentRound = () => {
  return ROOM_STORE.room.get()?.round ?? null;
};

const timeLeft = (round: IRoomRound) => {
  return round.phase === "active" && round.endsAt && round.startedAt
    ? Math.max(0, round.endsAt - serverNow())
    : null;
};

const TIME_WARNINGS = [30, 10];

const isLocked = () => {
  const round = currentRound();

  if (!round) return true;
  const open = round.phase === "active" && serverNow() < (round.endsAt ?? 0);

  return !open || hasWonRound(round.index);
};

export const RoomPlay = () => {
  const [, setTick, subscribeTick] = ultraState(Date.now());
  const [getNotice, setNotice, subscribeNotice] = ultraState({ text: "", round: -1 });
  let lastGuess = "";
  const $announcer = <p className="sr-only" role="status" />;

  const announce = (message: string) => {
    $announcer.textContent = message;
  };

  let lastLeft = Infinity;
  const room = [ROOM_STORE.room.subscribe];
  const clockSubs = [ROOM_STORE.room.subscribe, subscribeTick];
  const lockSubs = [ROOM_STORE.room.subscribe, ROOM_STORE.guesses.subscribe, subscribeTick];

  const roundNumber = () => {
    const r = ROOM_STORE.room.get();

    return r?.round ? `Round ${r.round.index + 1} of ${r.rounds}` : "";
  };

  const paintClock = ($s: HTMLElement) => {
    const round = currentRound();
    const left = round ? timeLeft(round) : null;
    const secs = left === null ? null : Math.ceil(left / 1000);

    $s.textContent = secs === null ? "" : `${secs}s left`;
    if (secs === null) return;

    const warning = TIME_WARNINGS.find((t) => {
      return lastLeft > t && secs <= t && secs > 0;
    });

    lastLeft = secs;
    if (warning) announce(`${secs} seconds left.`);
  };

  const paintTimerFill = ($fill: HTMLElement) => {
    const round = currentRound();

    if (!round) return;
    const left = timeLeft(round);

    $fill.style.transform =
      left !== null
        ? `scaleX(${left / (ROOM_STORE.room.get()?.roundMs ?? ROOM_ROUND_MS)})`
        : round.phase === "ended"
          ? "scaleX(0)"
          : "scaleX(1)";
  };

  const bannerText = () => {
    const reveal = currentRound()?.reveal;

    if (!reveal) return "";
    const w = reveal.winner;

    return `${reveal.title} - ${w ? `${w.nickname} +${w.points}` : "nobody got it"}`;
  };

  const paintGuessLock = ($i: HTMLElement) => {
    const $input = $i as HTMLInputElement;
    const locked = isLocked();
    const unlocked = $input.disabled && !locked;

    $input.disabled = locked;
    if (unlocked && document.activeElement === document.body) $input.focus();
  };

  const paintSubmitLock = ($b: HTMLElement) => {
    setButtonDisabled($b, isLocked());
  };

  const $guess = (
    <input
      className={[s.input, s.grow]}
      name="guess"
      placeholder="e.g. Batman Vol 1 1"
      autocomplete="off"
      aria-label="Your guess: series, volume and issue number"
      onKeydown={(e) => {
        if (e.key !== "ArrowUp" || !lastGuess) return;
        e.preventDefault();
        const $input = e.currentTarget;

        $input.value = lastGuess;
        $input.setSelectionRange(lastGuess.length, lastGuess.length);
      }}
      trigger={[{ subscriber: lockSubs, triggerFunction: paintGuessLock }]}
      onMount={[paintGuessLock]}
    />
  ) as HTMLInputElement;

  const onSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    const $sent = e.currentTarget as HTMLFormElement;
    const text = $guess.value.trim();

    if (!text) return;
    lastGuess = text;
    const round = currentRound()?.index ?? -1;

    const notify = (message: string) => {
      if (currentRound()?.index === round) setNotice({ text: message, round });
    };

    notify("");
    const submission = submitRoomGuess(text);

    $sent.reset();
    $guess.focus();
    if (!submission) return;
    if (submission.result.correct) notify("Correct!");

    try {
      const final = await submission.settled;

      if (final.correct) {
        notify(final.points ? `Correct! +${final.points}` : "Correct, but too late.");
      }
    } catch (err) {
      notify(messageOf(err));
      if (!$guess.value) $guess.value = text;
    }
  };

  const paintNotice = ($p: HTMLElement) => {
    const notice = getNotice();
    const text = notice.round === currentRound()?.index ? notice.text : "";

    if ($p.textContent === text) return;
    $p.textContent = text;
    $p.classList.toggle(s.success, text.startsWith("Correct!"));
  };

  return (
    <div
      className={[s.screen, "room-play"]}
      onMount={[
        () => {
          const id = setInterval(() => {
            setTick(Date.now());
          }, TICK_MS);

          return () => {
            clearInterval(id);
          };
        },
      ]}
    >
      <RoomRoundModal
        focusAfter={() => {
          return $guess;
        }}
      />
      {$announcer}
      <div className={[s.screen, "room-play-stage"]}>
        <h2 className="sr-only">Cover</h2>
        <div className={s.status}>
          <span>{roundNumber}</span>
          <span
            role="timer"
            trigger={[{ subscriber: clockSubs, triggerFunction: paintClock }]}
            onMount={[paintClock]}
          />
        </div>
        <div aria-hidden="true" className={s.timer}>
          <div
            className={s.timerFill}
            trigger={[{ subscriber: clockSubs, triggerFunction: paintTimerFill }]}
            onMount={[paintTimerFill]}
          />
        </div>
        <RoomCover tick={subscribeTick} />
      </div>
      <div className={[s.screen, "room-play-side"]}>
        <RoomHints />
        <h2 className="sr-only">Guesses</h2>
        <div className={s.chat}>
          <UltraActivity
            component={
              <p className={s.banner}>{bannerText}</p>
            }
            mode={{
              state: () => {
                return Boolean(currentRound()?.reveal);
              },
              subscriber: room,
            }}
          />
          <RoomFeed onAnnounce={announce} />
          <p
            className={s.error}
            role="status"
            trigger={[{ subscriber: [subscribeNotice, ...room], triggerFunction: paintNotice }]}
            onMount={[paintNotice]}
          />
          <form className={s.row} onSubmit={onSubmit}>
            {$guess}
            <Button
              label="Guess"
              type="submit"
              trigger={[{ subscriber: lockSubs, triggerFunction: paintSubmitLock }]}
              onMount={[paintSubmitLock]}
            />
          </form>
        </div>
      </div>
    </div>
  );
};
