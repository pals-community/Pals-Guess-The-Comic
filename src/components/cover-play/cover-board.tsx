import type { ICoverIssue } from "../../domain/types";
import { isLastRankedCover, isRankedActive } from "../../store/ranked.store";
import { Guesser } from "../guesser";
import { GuessHistory } from "../guess-history";
import { CoverColumn } from "./cover-column";
import { CoverHints } from "./cover-hints";
import { CoverImage } from "./cover-image";
import { CoverSideControls } from "./cover-side-controls";
import { EndActions } from "./end-actions";
import { EndPanel } from "./end-panel";
import { RankedEndActions } from "./ranked-end-actions";
import { RankedProgress } from "./ranked-progress";

export const CoverBoard = ({
  issue,
  onContinue,
  onReplay,
}: {
  issue: ICoverIssue;
  onContinue: () => void;
  onReplay: () => void;
}) => {
  const ranked = isRankedActive();

  return (
    <CoverColumn className="cover-board">
      <CoverColumn className="cover-hints">
        <CoverHints issue={issue} />
      </CoverColumn>
      <CoverColumn>
        <CoverImage issue={issue} />
        <EndPanel issue={issue} />
      </CoverColumn>
      <CoverColumn>
        {ranked ? <RankedProgress /> : <></>}
        <CoverSideControls />
        <Guesser keepInput />
        <GuessHistory />
        {ranked ? (
          <RankedEndActions onContinue={onContinue} last={isLastRankedCover()} />
        ) : (
          <EndActions onReplay={onReplay} />
        )}
      </CoverColumn>
    </CoverColumn>
  );
};
