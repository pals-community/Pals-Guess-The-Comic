import { ultraReplaceChildren, ultraStyles } from "ultra-light-js";
import type { ICoverIssue } from "../../domain/types";
import { WIKI_LABELS } from "../../domain/constants";
import { GAME_STORE, isOver } from "../../store/game.store";

const styles = ultraStyles(`
  .list {
    display: grid;
    grid-template-columns: 1fr;
    gap: 10px;
    margin: 0;
    padding: 20px 16px;
    background: var(--ff-deep-blue);
    border: 3px solid var(--ff-gold);
    border-radius: 10px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.5);
    color: #fff;
    text-align: center;
    justify-items: center;
    max-height: 40vh;
    overflow-y: auto;
  }
  .label {
    display: block;
    font-size: 1.15rem;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: var(--ff-gold);
  }
  .value {
    display: block;
    margin: 0;
    font-size: 1.9rem;
    overflow-wrap: anywhere;
  }
`);

const MISSING = "—";
const HINT_UNLOCK = { artist: 2, writer: 3, firstWords: 4 };

export function CoverHints({ issue }: { issue: ICoverIssue }) {
  const firstWords = issue.title.trim().split(/\s+/).slice(0, 2).join(" ");

  const hints: [number, string, string][] = [
    [0, "Publisher", WIKI_LABELS[issue.wiki]],
    [0, "Year", String(issue.year)],
    [HINT_UNLOCK.artist, "Artist", issue.artist ?? MISSING],
    [HINT_UNLOCK.writer, "Writer", issue.writer ?? MISSING],
    [HINT_UNLOCK.firstWords, "First 2 words", firstWords],
  ];

  const paintHints = ($el: HTMLElement) => {
    const over = isOver();
    const guesses = GAME_STORE.guesses.get();

    ultraReplaceChildren(
      $el,
      ...hints
        .filter(([at]) => {
          return over || guesses >= at;
        })
        .map(([, label, value]) => {
          return (
            <div>
              <span className={styles.label}>{label}</span>
              <span className={styles.value}>{value}</span>
            </div>
          );
        }),
    );
  };

  return (
    <div
      className={styles.list}
      onMount={[paintHints]}
      trigger={[
        {
          subscriber: [GAME_STORE.guesses.subscribe, GAME_STORE.status.subscribe],
          triggerFunction: paintHints,
        },
      ]}
    />
  );
}
