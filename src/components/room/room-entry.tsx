import { ultraState } from "ultra-light-js";
import { NICKNAME_MAX_LENGTH } from "../../domain/constants";
import { ROOM_CODE_LENGTH, ROOM_ROUND_CHOICES, isRoomCode } from "../../domain/multiplayer";
import { ROOM_STORE, enterRoom, hostRoom, readNickname } from "../../store/room.store";
import { Button } from "../button/button";
import { messageOf } from "./room-parts";
import { Panel, roomStyles as s } from "./room-ui";
import { navigateTo } from "../../services/navigate";
import { RoundChoice } from "./round-choice";

const initialCode = () => {
  return (new URLSearchParams(location.search).get("code") ?? "").toUpperCase();
};

export const RoomEntry = () => {
  const [getRounds, setRounds] = ultraState(ROOM_ROUND_CHOICES[0]);
  //nothing paints these drafts while they are typed
  let nicknameDraft = readNickname();
  let codeDraft = initialCode();
  const [getError, setError] = ultraState("");
  const [isBusy, setBusy] = ultraState(false);

  const run = async (action: (nickname: string) => Promise<void>) => {
    const nickname = nicknameDraft.trim();

    if (!nickname) return setError("Enter a nickname.");
    setError("");
    setBusy(true);

    try {
      await action(nickname);
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  };

  const errorText = () => {
    return getError() || ROOM_STORE.error.get() || "";
  };

  return (
    <div className={[s.screen, "room-entry"]}>
      <div className="room-span">
        <Panel title="Your name">
          <input
            className={s.input}
            maxLength={NICKNAME_MAX_LENGTH}
            placeholder="Nickname"
            autocomplete="off"
            aria-label="Nickname"
            value={nicknameDraft}
            onInput={(e) => {
              nicknameDraft = e.currentTarget.value;
            }}
          />
        </Panel>
      </div>
      <Panel title="Host a room">
        <div className={s.row}>
          {ROOM_ROUND_CHOICES.map((n) => {
            return (
              <RoundChoice
                n={n}
                selected={getRounds}
                onPick={setRounds}
              />
            );
          })}
        </div>
        <Button
          label="Create room"
          onClick={() => {
            return run((name) => {
              return hostRoom(name, getRounds());
            });
          }}
          disabled={isBusy}
        />
      </Panel>
      <Panel title="Join a room">
        <div className={s.row}>
          <input
            className={[s.input, s.codeInput, s.grow]}
            maxLength={ROOM_CODE_LENGTH}
            placeholder="CODE"
            aria-label="Room code"
            value={codeDraft}
            onInput={(e) => {
              codeDraft = e.currentTarget.value;
            }}
          />
          <Button
            label="Join"
            onClick={() => {
              return run(async (name) => {
                const value = codeDraft.trim().toUpperCase();

                if (!isRoomCode(value)) throw new Error("Enter the 5 character room code.");
                await enterRoom(value, name);
              });
            }}
            disabled={isBusy}
          />
        </div>
      </Panel>
      <div className={[s.screen, "room-span"]}>
        <p className={s.error} role="alert">
          {errorText}
        </p>
        <Button
          label="Back"
          onClick={() => {
            return navigateTo("/cover");
          }}
        />
      </div>
    </div>
  );
};
