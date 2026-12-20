import { COVER_MIN_YEAR } from "../../domain/constants";
import { UltraActivity, ultraState } from "ultra-light-js";
import { ROOM_DEFAULT_ROUND_SECS, ROOM_ROUND_SECS_CHOICES } from "../../domain/multiplayer";
import { ROOM_STORE, saveSettings, startGame } from "../../store/room.store";
import { YearRange } from "../year-range/year-range";
import { Button } from "../button/button";
import { isHost, messageOf, leave } from "./room-parts";
import { RoomScoreboard } from "./room-scoreboard";
import { Panel, roomStyles as s } from "./room-ui";
import { SecsChoice } from "./secs-choice";

export const RoomLobby = () => {
  const [getError, setError] = ultraState("");
  const [isStarting, setStarting] = ultraState(false);
  const [getCopy, setCopy] = ultraState("Copy code");
  const [getPicked, setPicked] = ultraState<number | null>(null);
  const room = [ROOM_STORE.room.subscribe];

  const onCopyClick = async () => {
    const value = ROOM_STORE.room.get()?.code ?? "";

    try {
      await navigator.clipboard.writeText(value);
      setCopy("Copied!");
    } catch {
      setCopy(value);
    }
  };

  const onStartClick = async () => {
    setStarting(true);

    try {
      await startGame();
    } catch (e) {
      setError(messageOf(e));
      setStarting(false);
    }
  };

  const initial = ROOM_STORE.room.get();

  const selectedSecs = () => {
    const picked = getPicked();

    if (picked !== null && isHost()) return picked;

    return (ROOM_STORE.room.get()?.roundMs ?? ROOM_DEFAULT_ROUND_SECS * 1000) / 1000;
  };

  let yearTimer: ReturnType<typeof setTimeout> | undefined;

  const save = async (settings: Parameters<typeof saveSettings>[0]) => {
    try {
      setError("");
      await saveSettings(settings);
    } catch (e) {
      setError(messageOf(e));
    }
  };

  const pickSecs = (n: number) => {
    setPicked(n);
    void save({ roundSecs: n });
  };

  const onYearChange = (yearFrom: number, yearTo: number) => {
    clearTimeout(yearTimer);

    yearTimer = setTimeout(() => {
      return void save({ yearFrom, yearTo });
    }, 400);
  };

  return (
    <div className={[s.screen, "room-lobby"]}>
      <div className={s.screen}>
        <Panel title="Room code">
          <p className={s.code}>
            {() => {
              return ROOM_STORE.room.get()?.code ?? "";
            }}
          </p>
          <Button
            label={getCopy}
            variant="ghost"
            grow
            onClick={onCopyClick}
          />
        </Panel>
        <UltraActivity
          component={
            <Panel title="Settings">
              <p className={s.note}>Time per round</p>
              <div className={s.row}>
                {ROOM_ROUND_SECS_CHOICES.map((n) => {
                  return <SecsChoice n={n} selected={selectedSecs} onPick={pickSecs} />;
                })}
              </div>
              <p className={s.note}>Year range</p>
              <YearRange
                from={initial?.yearFrom ?? COVER_MIN_YEAR}
                to={initial?.yearTo ?? new Date().getFullYear()}
                onChange={onYearChange}
              />
            </Panel>
          }
          mode={{ state: isHost, subscriber: room }}
        />
      </div>
      <Panel title="Players">
        <RoomScoreboard showScores={false} />
      </Panel>
      <div className={[s.screen, "room-span"]}>
        <UltraActivity
          component={
            <Button
              label="Start game"
              onClick={onStartClick}
              disabled={isStarting}
            />
          }
          mode={{ state: isHost, subscriber: room }}
        />
        <p className={s.error}>{getError}</p>
        <Button label="Leave" onClick={leave} />
      </div>
    </div>
  );
};
