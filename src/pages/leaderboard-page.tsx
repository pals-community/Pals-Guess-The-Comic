import { UltraActivity, ultraReplaceChildren, ultraState, ultraStyles } from "ultra-light-js";
import { LeaderboardTable } from "../components/leaderboard/leaderboard-table";
import { Button } from "../components/button/button";
import { fetchLeaderboard, ILeaderboardEntry } from "../services/leaderboard.service";
import { navigateTo } from "../services/navigate";

const styles = ultraStyles(`

  .root {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
  }

  .header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 4px 12px;
    padding-bottom: 8px;
    border-bottom: 3px solid var(--ff-gold);
  }

  .heading {
    margin: 0;
    font-family: var(--display-face);
    font-size: 2.4rem;
    font-weight: 800;
    line-height: 1;
    text-transform: uppercase;
    color: var(--ff-gold);
    text-shadow: 3px 3px 0 var(--ff-ink);
  }

  .subtitle {
    margin: 0;
    font-size: 1rem;
    color: var(--ff-panel-blue);
  }

  .message {
    margin: 0;
    padding: 28px 0;
    text-align: center;
    font-size: 1.1rem;
    color: #fff;
  }

  .error {
    margin: 0;
    padding: 14px 16px;
    text-align: center;
    color: var(--ff-red-hi);
    background: color-mix(in srgb, var(--ff-ink) 50%, transparent);
    border: 1px solid var(--ff-red-hi);
    border-radius: var(--radius);
  }

`);

type TError = { text: string; className: string };

export function LeaderboardPage() {

  const [getEntries, setEntries, subsEntries] = ultraState<ILeaderboardEntry[]>([]);

  const [getError, setError, subsError] = ultraState<TError>({
    text: "Loading scores…",
    className: `${styles.message} pulse`
  });

  fetchLeaderboard()
  .then(
    (entries) => {
      setEntries(entries);
      setError({ text: "", className: "" });
    },
    (e: Error) => {
      return setError({
        text: e.message,
        className: `${styles.error} rise`
      });
    },
  );

  return <div className={["mode-screen", "leaderboard-screen", styles.root]}>

    <UltraActivity
      mode={{ subscriber: subsError, state: () => getError().text !== '' }}
      component={
        <p className={(() => getError()?.className ?? "") as unknown as string}>
          {() => getError()?.text}
        </p>
      }
    />

    <header className={styles.header}>
      <h2 className={styles.heading}>Leaderboard</h2>
      <p className={styles.subtitle}>Top 50 all time</p>
    </header>

    <div>
      <LeaderboardTable
        entries={[getEntries, subsEntries]}
      />
    </div>

    <Button
      label="Back"
      variant="ghost"
      onClick={() => {
        return navigateTo("/cover");
      }}
    />

  </div>
}
