import { UltraActivity, ultraReplaceChildren, ultraState, ultraStyles } from "ultra-light-js";
import { NICKNAME_MAX_LENGTH, NICKNAME_STORAGE_KEY } from "../../domain/constants";
import {
  submitScore,
  fetchLeaderboard,
  type ILeaderboardEntry,
} from "../../services/leaderboard.service";
import { RANKED_COVERS, RANKED_MAX_SCORE, rankedTotal } from "../../store/ranked.store";
import { LeaderboardTable } from "../leaderboard/leaderboard-table";
import { Button } from "../button/button";
import { navigateTo } from "../../services/navigate";
import { CONFIRM_CONTEXT } from "../../store/confirm.store";
import { bound } from "../../ui/bound";

const styles = ultraStyles(`
  .stage {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 70vh;
  }
  .root {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    max-width: 420px;
    margin: 0 auto;
    padding: 22px 20px;
    box-sizing: border-box;
    background: rgba(0, 0, 0, .28);
    border: 1px solid rgba(255, 255, 255, .18);
    border-radius: 16px;
  }
  .heading {
    margin: 0;
    text-align: center;
    font-family: var(--display-face);
    font-size: 1.15rem;
    letter-spacing: .1em;
    text-transform: uppercase;
    color: var(--ff-gold);
  }
  .scoreBox {
    display: flex;
    align-items: baseline;
    justify-content: center;
    gap: 8px;
  }
  .total {
    margin: 0;
    font-family: var(--display-face);
    font-size: 3.4rem;
    line-height: 1;
    font-weight: 700;
    color: #fff;
  }
  .max {
    margin: 0;
    font-size: 1.1rem;
    color: rgba(255, 255, 255, .65);
  }
  .form {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .input {
    width: 100%;
    box-sizing: border-box;
    height: 46px;
    padding: 0 14px;
    font-size: 1.05rem;
    text-align: center;
    color: var(--ff-navy);
    background: var(--ff-panel-blue);
    border: 2px solid transparent;
    border-radius: var(--radius);
  }
  .message {
    margin: 0;
    text-align: center;
    color: #fff;
    font-size: .95rem;
  }
  .error {
    margin: 0;
    text-align: center;
    color: var(--ff-red-hi);
  }
  .actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .secondary {
    display: flex;
    gap: 10px;
  }
`);

const readNickname = () => {
  try {
    return localStorage.getItem(NICKNAME_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
};

const saveNickname = (nickname: string) => {
  try {
    localStorage.setItem(NICKNAME_STORAGE_KEY, nickname);
  } catch {}
};

type Board = { entries: ILeaderboardEntry[]; highlightId?: string };

export function RankedSummary({ onPlayAgain }: { onPlayAgain: () => void }) {
  
  const score = rankedTotal();
  const [isSubmitted, setSubmitted, subscribeSubmitted] = ultraState(false);
  const [isSending, setSending] = ultraState(false);
  const [getNote, setNote] = ultraState({ text: "", isError: false });
  const [getBoard, setBoard, subscribeBoard] = ultraState<Board | null>(null);

  const leaveSummary = (go: () => void) => {
    if (isSubmitted() || score === 0) return go();

    CONFIRM_CONTEXT.show({
      title: "Discard your score?",
      message: `Your ${score} points haven't been submitted to the leaderboard.`,
      confirmText: "Discard",
      cancelText: "Stay",
      onConfirm: go,
    });
  };

  const paintBoard = ($div: HTMLElement) => {
    const board = getBoard();

    if (board) {
      ultraReplaceChildren(
        $div,
        <LeaderboardTable entries={board.entries} highlightId={board.highlightId} />,
      );
    }
  };

  const $input = (
    <input
      type="text"
      maxLength={NICKNAME_MAX_LENGTH}
      autocomplete="nickname"
      aria-label="Nickname"
      placeholder="Nickname"
      className={styles.input}
    />
  ) as HTMLInputElement;

  $input.value = readNickname();

  const onSubmit = async (e: Event) => {
    e.preventDefault();
    const nickname = $input.value.trim();

    if (!nickname) {
      setNote({ text: "Enter a nickname.", isError: true });
      $input.focus();

      return;
    }

    setSending(true);
    setNote({ text: "Submitting...", isError: false });

    try {
      const result = await submitScore(nickname, score);

      setSubmitted(true);
      saveNickname(nickname);
      setBoard({ entries: result.entries, highlightId: result.id });

      const outcome = result.onBoard
        ? "You're on the board!"
        : "Your score didn't make the top 50.";

      setNote({ text: outcome, isError: false });
    } catch (err) {
      setSending(false);
      const message = err instanceof Error ? err.message : "Couldn't submit your score.";

      setNote({ text: message, isError: true });
    }
  };

  fetchLeaderboard()
  .then(
    (entries) => {
      if (!getBoard()) setBoard({ entries });
    },
    () => {},
  );

  return (
    <div className={styles.stage}>
      
      <div className={styles.root}>
        
        <h2 className={styles.heading}>Run complete ({RANKED_COVERS} covers)</h2>
        
        <div className={styles.scoreBox}>
          <p className={styles.total}>{score}</p>
          <p className={styles.max}>/ {RANKED_MAX_SCORE}</p>
        </div>

        <UltraActivity
          component={<form className={styles.form} onSubmit={onSubmit} />}
          mode={{
            state: () => {
              return !isSubmitted();
            },
            subscriber: subscribeSubmitted,
          }}
        >
          {$input}
          <Button
            label="Submit"
            type="submit"
            fullWidth
            disabled={isSending}
          />
        </UltraActivity>
        <p
          role="status"
          className={bound(() => {
            return getNote().isError ? styles.error : styles.message;
          })}
        >
          {() => {
            return getNote().text;
          }}
        </p>
        <div
          trigger={[{ subscriber: subscribeBoard, triggerFunction: paintBoard }]}
          onMount={[paintBoard]}
        />

        <div className={styles.actions}>

          <Button
            label="Play again"
            fullWidth
            onClick={() => {
              return leaveSummary(onPlayAgain);
            }}
          />

          <div className={styles.secondary}>
           
            <Button
              label="Leaderboard"
              variant="ghost"
              grow
              onClick={() => {
                return leaveSummary(() => {
                  return navigateTo("/leaderboard");
                });
              }}
            />
            
            <Button
              label="Back"
              variant="ghost"
              grow
              onClick={() => {
                return leaveSummary(() => {
                  return navigateTo("/cover");
                });
              }}
            />

          </div>

        </div>

      </div>

    </div>
    
  );
}
