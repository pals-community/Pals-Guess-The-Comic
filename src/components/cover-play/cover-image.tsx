import type { ICoverIssue } from "../../domain/types";
import { GAME_STORE, isOver } from "../../store/game.store";
import { currentFragmentCount, revealedFragments } from "../../store/cover.store";
import { CoverView } from "../cover-view/cover-view";

export function CoverImage({ issue }: { issue: ICoverIssue }) {
  return (
    <CoverView
      src={() => {
        return issue.cover;
      }}
      fragments={currentFragmentCount()}
      revealed={() => {
        return revealedFragments(GAME_STORE.guesses.get(), isOver());
      }}
      subscribers={[GAME_STORE.guesses.subscribe, GAME_STORE.status.subscribe]}
    />
  );
}
