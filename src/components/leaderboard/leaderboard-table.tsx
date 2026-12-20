import { UltraActivity, ultraEffect, ultraReplaceChildren, ultraStyles } from "ultra-light-js";
import type { ILeaderboardEntry } from "../../services/leaderboard.service";
import { TUltraGetter, TUltraSubscriber } from "../../domain/types";

const styles = ultraStyles(`

  .list {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0 8px 0 0;
    list-style: none;
    color: #fff;
    max-height: min(60dvh, 520px);
    overflow-y: auto;
  }
  
  .row {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 12px;
    min-height: 46px;
    padding: 0 12px 0 4px;
    border-bottom: 1px solid color-mix(in srgb, var(--ff-panel-blue) 24%, transparent);
  }
  
  .mine {
    color: var(--ff-navy);
    background: var(--ff-panel-blue);
    text-shadow: none;
  }
  
  .rank {
    flex: 0 0 2.5rem;
    text-align: center;
    font-family: var(--display-face);
    font-size: 1.2rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  
  .gold {
    color: var(--ff-gold);
  }
  
  .silver {
    color: var(--ff-silver);
  }
  
  .bronze {
    color: var(--ff-bronze);
  }
  
  .name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 1.15rem;
    font-weight: 600;
  }
  
  .score {
    font-family: var(--display-face);
    font-size: 1.3rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  
  .empty {
    margin: 0;
    text-align: center;
    color: #fff;
  }
    
`);

export function LeaderboardTable({
  entries,
  highlightId,
}: {
  entries: [TUltraGetter<ILeaderboardEntry[]>, TUltraSubscriber<ILeaderboardEntry[]>]
  highlightId?: string;
}) {

  const podium = [styles.gold, styles.silver, styles.bronze];

  const join = (...classes: (string | false | undefined)[]) => {
    return classes.filter(Boolean).join(" ");
  };

  const repaint = ($ol: HTMLOListElement) => {
    ultraReplaceChildren(
      $ol,
      ...entries[0]().map((entry, i) => {
        const mine = entry.id === highlightId;
        const medal = mine ? undefined : podium[i];
        const leader = i === 0 ? medal : undefined;
        return (
          <li className={join(styles.row, mine && styles.mine)}>
            <span className={join(styles.rank, medal)}>{i + 1}</span>
            <span className={join(styles.name, leader)}>{entry.nickname}</span>
            <span className={join(styles.score, leader)}>{entry.score.toLocaleString()}</span>
          </li>
        );
      })
    )
  }

  return (<>

    <UltraActivity
      component={<p className={styles.empty}>No scores yet. Be the first!</p>}
      mode={{
        state: () => !entries[0]().length,
        subscriber: entries[1]
      }}
    />

    <UltraActivity
      mode={{
        state: () => entries[0]().length > 0,
        subscriber: entries[1]
      }}
      component={
        <ol
          className={styles.list}
          onMount={[$ol => ultraEffect(() => repaint($ol))]}
        ></ol>
      }
    />

  </>);
}
