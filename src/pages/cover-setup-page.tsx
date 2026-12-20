import { ultraState, ultraStyles } from "ultra-light-js";
import {
  COVER_FRAGMENTS_DEFAULT,
  COVER_FRAGMENT_CHOICES,
  COVER_MIN_YEAR,
  TOTAL_GUESSES,
  WIKI_LABELS,
} from "../domain/constants";
import { Button } from "../components/button/button";
import { Checkbox } from "../components/checkbox";
import { YearRange } from "../components/year-range/year-range";
import type { CoverWikiId } from "../domain/types";
import { CONFIRM_CONTEXT } from "../store/confirm.store";
import { COVER_SETUP } from "../store/cover.store";
import {
  RANKED_COVERS,
  RANKED_MAX_SCORE,
  RANKED_POINTS,
  endRankedRun,
  startRankedRun,
} from "../store/ranked.store";
import { navigateTo } from "../services/navigate";
import { CrownIcon, FriendsIcon, StocksIcon } from "../ui/icons";
import { Choices } from "../components/cover-setup/choices";

const styles = ultraStyles(`
  
  .root {
    display: flex;
    flex-direction: column;
    gap: 18px;
    width: 100%;
  }

  .panel {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px;
    background: rgba(0, 0, 0, 0.42);
    border-radius: var(--radius);
    color: #fff;
  }

  .col {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  .actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .wide {
    grid-column: 1 / -1;
  }

  .start {
    height: 64px;
    font-size: 1.7rem;
  }

  .heading {
    margin: 0;
    font-family: var(--display-face);
    font-size: 1.2rem;
    letter-spacing: .06em;
    text-transform: uppercase;
  }

  .yearSlot {
    height: 76px;
  }

  .yearInput {
    width: 100%;
    height: 50px;
    padding: 0 14px;
    font-size: 1.05rem;
    color: var(--ff-navy);
    background: var(--ff-panel-blue);
    border: 1px solid #000;
    border-radius: var(--radius);
  }

  .error {
    margin: 0;
    min-height: 1.2em;
    font-size: .95rem;
    color: #ffb4b4;
  }

`);

export function CoverSetupPage() {

  const COVER_WIKIS: CoverWikiId[] = ["dc", "marvel"];

  const rankedRules = () => {
    return [
      { label: "Covers", value: `${RANKED_COVERS} per run, random Marvel or DC issues` },
      {
        label: "Year",
        value: `Random, between ${COVER_MIN_YEAR} and ${new Date().getFullYear()}`,
      },
      {
        label: "Fragments",
        value: `${COVER_FRAGMENTS_DEFAULT} per cover, more revealed after each wrong guess`,
      },
      { label: "Guesses", value: `${TOTAL_GUESSES} per cover` },
      {
        label: "Points",
        value: `${RANKED_POINTS.map((p, i) => {
          return `#${i + 1}: ${p}`;
        }).join(" · ")} · miss: 0`,
      },
      { label: "Max score", value: `${RANKED_MAX_SCORE}, submitted to the leaderboard` },
    ];
  };

  function parseYear(raw: string): number | null {
    const value = raw.trim();
    if (!/^\d{4}$/.test(value)) return null;
    const year = Number(value);
    return year >= COVER_MIN_YEAR && year <= new Date().getFullYear() ? year : null;
  }

  COVER_SETUP.stage = "configuring";
  endRankedRun();

  const [isRandomYear, setRandomYear] = ultraState(COVER_SETUP.randomYear);
  const [getYearError, setYearError] = ultraState("");

  const $yearInput = (
    <input
      type="text"
      inputMode="numeric"
      maxLength="4"
      autocomplete="off"
      aria-label="Year"
      placeholder={`${COVER_MIN_YEAR} - ${new Date().getFullYear()}`}
      value={COVER_SETUP.year}
      className={styles.yearInput}
      onInput={() => {
        return setYearError("");
      }}
      hidden={isRandomYear}
    />
  ) as HTMLInputElement;

  const onStartClick = () => {

    if (!COVER_SETUP.randomYear) {

      const year = parseYear($yearInput.value);

      if (year === null) {
        setYearError(`Enter a year between ${COVER_MIN_YEAR} and ${new Date().getFullYear()}`);
        $yearInput.focus();
        return;
      }

      COVER_SETUP.year = year;
    }

    COVER_SETUP.stage = "playing";

    navigateTo("/cover/play");

  };

  const onRankedClick = () => {
    return CONFIRM_CONTEXT.show({
      title: "Start ranked run?",
      message: "Here is how a ranked run works:",
      items: rankedRules(),
      itemsLabel: "Rules",
      confirmText: "Start",
      cancelText: "Cancel",
      onConfirm: () => {
        startRankedRun();
        COVER_SETUP.stage = "playing";
        navigateTo("/cover/play");
      },
    });
  };

  return (
    <div className={["mode-screen", "cover-setup", styles.root]}>

      <section className={["cover-setup-panel", styles.panel]}>

        <div className={styles.col}>

          <h2 className={styles.heading}>Wiki</h2>

          <Choices
            label="Wiki"
            options={COVER_WIKIS.map((w) => {
              return { value: w, text: WIKI_LABELS[w] };
            })}
            selected={COVER_SETUP.wiki}
            onChoose={(value) => {
              COVER_SETUP.wiki = value as CoverWikiId;
            }}
          />

          <h2 className={styles.heading}>Fragments</h2>

          <Choices
            label="Fragments"
            options={COVER_FRAGMENT_CHOICES.map((n) => {
              return { value: String(n), text: String(n) };
            })}
            selected={String(COVER_SETUP.fragments)}
            onChoose={(value) => {
              COVER_SETUP.fragments = Number(value);
            }}
          />

        </div>

        <div className={styles.col}>

          <h2 className={styles.heading}>Year</h2>

          <div className={styles.yearSlot}>

            {$yearInput}

            <div
              hidden={() => {
                return !isRandomYear();
              }}
            >
              <YearRange
                from={COVER_SETUP.yearFrom}
                to={COVER_SETUP.yearTo}
                onChange={(from, to) => {
                  COVER_SETUP.yearFrom = from;
                  COVER_SETUP.yearTo = to;
                }}
              />
            </div>

          </div>

          <Checkbox
            label="Random year"
            checked={COVER_SETUP.randomYear}
            onChange={(on) => {
              COVER_SETUP.randomYear = on;
              setRandomYear(on);
              setYearError("");
            }}
          />

          <p role="alert" className={styles.error}>
            {getYearError}
          </p>

        </div>
      </section>

      <div className={["cover-setup-actions", styles.actions]}>

        <Button
          label="Start"
          size="lg"
          fullWidth
          className={[styles.wide, styles.start]}
          onClick={onStartClick}
        />

        <Button
          label={`Ranked (${RANKED_COVERS} covers)`}
          icon={<StocksIcon />}
          variant="ranked"
          size="lg"
          fullWidth
          className={[styles.wide, "cover-mode"]}
          onClick={onRankedClick}
        />

        <Button
          label="Play with friends"
          icon={<FriendsIcon />}
          variant="friends"
          size="lg"
          fullWidth
          className={[styles.wide, "cover-mode"]}
          onClick={() => {
            return navigateTo("/cover/room");
          }}
        />

        <Button
          label="Back"
          variant="ghost"
          fullWidth
          onClick={() => {
            return navigateTo("/");
          }}
        />

        <Button
          label="Leaderboard"
          icon={<CrownIcon />}
          variant="gold"
          fullWidth
          onClick={() => {
            return navigateTo("/leaderboard");
          }}
        />

      </div>

    </div>
  );
}
