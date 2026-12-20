import { ultraStyles } from "ultra-light-js";
import type { ICoverIssue } from "../../domain/types";
import { OverOnly } from "./over-only";

const styles = ultraStyles(`
  .column {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
  }
  .title {
    margin: 0;
    text-align: center;
    font-family: var(--display-face);
    font-size: 1.3rem;
    font-weight: 700;
    color: var(--ff-gold);
  }
`);

export function EndPanel({ issue }: { issue: ICoverIssue }) {
  return (
    <OverOnly className={styles.column}>
      <p className={styles.title}>{`${issue.title} (${issue.year})`}</p>
    </OverOnly>
  );
}
