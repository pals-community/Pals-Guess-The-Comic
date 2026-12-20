import { ultraStyles } from "ultra-light-js";
import type { CoverSubscriber } from "./cover-view";

const styles = ultraStyles(`
  .mask {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    pointer-events: none;
  }
  .row {
    display: flex;
    flex: 1;
    min-height: 0;
  }
  .tile {
    flex: 1;
    background: var(--ff-navy);
    outline: 1px solid rgba(255, 255, 255, 0.35);
    transition: opacity .35s ease;
  }
`);

const buildTiles = (count: number) => {
  const rowCount = Math.ceil(Math.sqrt(count));

  return Array.from({ length: rowCount }, (_, r) => {
    const start = Math.floor((r * count) / rowCount);
    const end = Math.floor(((r + 1) * count) / rowCount);

    return (
      <div className={styles.row}>
        {Array.from({ length: end - start }, () => {
          return <div className={styles.tile} />;
        })}
      </div>
    );
  });
};

interface ITileMaskProps {
  count: number;
  subscribers: CoverSubscriber[];
  paint: ($mask: HTMLElement) => void;
  masks: Set<HTMLElement>;
  inline?: Partial<CSSStyleDeclaration>;
  onMount?: (($mask: HTMLElement) => void | (() => void))[];
}

export const TileMask = ({
  count,
  subscribers,
  paint: paintMask,
  masks,
  inline,
  onMount = [],
}: ITileMaskProps) => {
  return (
    <div
      aria-hidden="true"
      className={styles.mask}
      style={inline}
      onMount={[
        paintMask,
        ($mask: HTMLElement) => {
          masks.add($mask);

          return () => {
            return masks.delete($mask);
          };
        },
        ...onMount,
      ]}
      trigger={[{ subscriber: subscribers, triggerFunction: paintMask }]}
    >
      {buildTiles(count)}
    </div>
  );
};
