import type { ITitleFeedback } from "../../domain/title-feedback";
import { roomStyles as s } from "./room-ui";
import { FeedbackChip } from "./feedback-chip";

export const FeedbackChips = ({ feedback }: { feedback: ITitleFeedback }) => {
  return (
    <div className={s.chips}>
      <FeedbackChip label="Series" state={feedback.series ? "match" : "wrong"} />
      {feedback.volume ? <FeedbackChip label="Vol" state={feedback.volume} /> : null}
      {feedback.issue ? <FeedbackChip label="Issue" state={feedback.issue} /> : null}
    </div>
  );
};
