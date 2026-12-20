import { ultraReplaceChildren } from "ultra-light-js";
import type { ITitleFeedback } from "../../domain/title-feedback";
import { ROOM_STORE } from "../../store/room.store";
import { roomStyles as s } from "./room-ui";
import { verdictOf } from "./verdict-of";
import { FeedbackChips } from "./feedback-chips";

const feedbackFor = (text: string) => {
  const own = [...ROOM_STORE.guesses.get()].reverse().find((g) => {
    return g.text === text;
  });

  return own?.result.feedback ?? null;
};

const spokenFeedback = (feedback: ITitleFeedback) => {
  return [
    `series ${feedback.series ? "correct" : "wrong"}`,
    ...(feedback.volume ? [`volume ${verdictOf(feedback.volume)}`] : []),
    ...(feedback.issue ? [`issue ${verdictOf(feedback.issue)}`] : []),
  ].join(", ");
};

export const RoomFeed = ({ onAnnounce }: { onAnnounce: (message: string) => void }) => {
  let rendered = "";
  let heard: Set<string> | null = null;

  const paintFeed = ($list: HTMLElement) => {
    const r = ROOM_STORE.room.get();

    if (!r) return;

    const nickname = r.players.find((p) => {
      return p.id === r.you;
    })?.nickname;

    const pending = ROOM_STORE.guesses.get().filter((g) => {
      return g.pending && g.round === r.round?.index;
    });

    const live = r.round?.phase === "active";

    const entries = [
      ...r.feed.map((g) => {
        return { id: String(g.id), author: g.nickname, text: g.text, mine: g.playerId === r.you };
      }),
      ...pending.map((g) => {
        return { id: "", author: nickname ?? "You", text: g.text, mine: true };
      }),
    ];

    const own = ROOM_STORE.guesses.get().at(-1);
    const signature = JSON.stringify([live, entries, own?.text, own?.result.feedback]);

    if (signature === rendered) return;
    rendered = signature;

    const others = r.feed.filter((g) => {
      return g.playerId !== r.you;
    });

    const messages = others
      .filter((g) => {
        return heard && !heard.has(String(g.id));
      })
      .map((g) => {
        return live ? `${g.nickname} made a guess.` : `${g.nickname} guessed ${g.text}.`;
      });

    const ownKey = own ? `own:${own.round}:${own.text}` : "";

    if (heard && own?.result.feedback && !heard.has(ownKey)) {
      messages.push(`${own.text}: ${spokenFeedback(own.result.feedback)}.`);
    }

    heard = new Set([
      ...others.map((g) => {
        return String(g.id);
      }),
      ownKey,
    ]);

    if (messages.length) onAnnounce(messages.join(" "));

    const atBottom = $list.scrollHeight - $list.scrollTop - $list.clientHeight < 40;
    const isNewOwn = entries.at(-1)?.mine === true;
    const scrollTop = $list.scrollTop;

    if (!entries.length) {
      ultraReplaceChildren($list, <li className={[s.note, s.empty]}>No guesses yet.</li>);

      return;
    }

    ultraReplaceChildren(
      $list,
      ...entries.map((g) => {
        const feedback = g.mine ? feedbackFor(g.text) : null;
        const masked = !g.mine && live;

        return (
          <li className={[s.msg, g.mine ? s.msgMe : ""]}>
            <span className={s.msgAuthor}>{g.author}</span>
            {masked ? (
              <span className={[s.msgText, s.msgMasked]}>Made a guess</span>
            ) : (
              <span className={s.msgText}>{g.text}</span>
            )}
            {feedback ? <FeedbackChips feedback={feedback} /> : null}
          </li>
        );
      }),
    );

    $list.scrollTop = atBottom || isNewOwn ? $list.scrollHeight : scrollTop;
  };

  return (
    <ul
      className={s.chatLog}
      aria-label="Guesses"
      tabIndex="0"
      trigger={[
        {
          subscriber: [ROOM_STORE.room.subscribe, ROOM_STORE.guesses.subscribe],
          triggerFunction: paintFeed,
        },
      ]}
      onMount={[paintFeed]}
    />
  );
};
