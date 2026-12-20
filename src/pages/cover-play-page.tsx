import { ultraReplaceChildren, ultraState } from "ultra-light-js";
import { CoverBoard } from "../components/cover-play/cover-board";
import { columnStyles } from "../components/cover-play/cover-column";
import { CoverError, CoverLoading } from "../components/cover-play/cover-message";
import { RankedSummary } from "../components/cover-play/ranked-summary";
import { COVER_MIN_YEAR } from "../domain/constants";
import type { CoverWikiId, ICoverIssue } from "../domain/types";
import { navigateTo } from "../services/navigate";
import { pickRandomIssue } from "../services/wiki.service";
import { COVER_SETUP, beginCoverRound, discardRound } from "../store/cover.store";
import { advanceRankedRun, isRankedActive, startRankedRun } from "../store/ranked.store";

//TYPES & INTERFACES

type Phase =
| { kind: "loading"; year: number }
| { kind: "board"; issue: ICoverIssue }
| { kind: "error"; message: string }
| { kind: "summary" };

//COMPONENT

export function CoverPlayPage() {

  let token = 0;
  const RANKED_WIKIS: CoverWikiId[] = ["dc", "marvel"];
  const RANKED_ATTEMPTS = 4;

  const randomYear = (from: number, to: number) => {
    return from + Math.floor(Math.random() * (to - from + 1));
  };

  const nextPick = (): { wiki: CoverWikiId; year: number } => {

    if (isRankedActive()) {
      return {
        wiki: RANKED_WIKIS[Math.floor(Math.random() * RANKED_WIKIS.length)],
        year: randomYear(COVER_MIN_YEAR, new Date().getFullYear()),
      };
    }

    return {
      wiki: COVER_SETUP.wiki,
      year: COVER_SETUP.randomYear
        ? randomYear(COVER_SETUP.yearFrom, COVER_SETUP.yearTo)
        : COVER_SETUP.year,
    };

  };

  const goBack = () => {
    return navigateTo("/cover");
  };

  if (COVER_SETUP.stage !== "playing") {
    queueMicrotask(goBack);
    return <div />;
  }

  const [phase, setPhase, subscribePhase] = ultraState<Phase>({
    kind: "loading",
    year: COVER_SETUP.year,
  });

  const nextRanked = () => {
    if (advanceRankedRun() === "next") return void load();
    discardRound();
    setPhase({ kind: "summary" });
  };

  const playAgainRanked = () => {
    startRankedRun();
    load();
  };

  const viewFor = (view: Phase): Node[] => {
    switch (view.kind) {
      case "loading":
        return [<CoverLoading year={view.year} />];
      case "error":
        return [<CoverError message={view.message} onRetry={load} onBack={goBack} />];
      case "board":
        return [<CoverBoard issue={view.issue} onContinue={nextRanked} onReplay={load} />];
      case "summary":
        return [<RankedSummary onPlayAgain={playAgainRanked} />];
    }
  };

  const paintPhase = ($el: HTMLElement) => {
    ultraReplaceChildren($el, ...viewFor(phase()));
  };

  const $page = (
    <div
      className={[columnStyles.root, "cover-page"]}
      trigger={[{ subscriber: subscribePhase, triggerFunction: paintPhase }]}
      onMount={[
        paintPhase,
        () => {
          load();
        },
      ]}
    />
  );

  async function load() {

    if (phase().kind === "loading" && token > 0) return;

    const mine = ++token;

    const isStale = () => {
      return mine !== token || !$page.isConnected;
    };

    discardRound();
    const attempts = isRankedActive() ? RANKED_ATTEMPTS : 1;

    for (let attempt = 1; attempt <= attempts; attempt++) {

      const { wiki, year } = nextPick();
      setPhase({ kind: "loading", year });

      try {

        const issue = await pickRandomIssue(wiki, year);
        if (isStale()) return;
        beginCoverRound(issue);
        setPhase({ kind: "board", issue });

        return;
      } catch (e) {

        if (isStale()) return;

        if (attempt === attempts) {
          setPhase({
            kind: "error",
            message: e instanceof Error ? e.message : "Something went wrong.",
          });
        }

      }
    }
  }

  return $page;

}
