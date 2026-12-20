import { ultraStyles } from "ultra-light-js";

export const rowStyles = ultraStyles(`
  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    min-height: 44px;
    padding: 6px 12px;
    font-family: var(--display-face);
    font-size: 1.2rem;
    font-weight: 600;
    letter-spacing: .04em;
    text-transform: uppercase;
    color: #fff;
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: 6px;
    box-shadow: inset 0 1px 8px rgba(0, 0, 0, 0.4);
    overflow: hidden;
  }
  .empty {
    opacity: 1;
  }
  .slot {
    width: 20px;
    text-align: center;
    font-size: 1rem;
    color: rgba(255, 255, 255, 0.4);
  }
`);

export const HistoryEmptyRow = ({ position }: { position: number }) => {
  return (
    <div className={[rowStyles.row, rowStyles.empty]} aria-hidden="true">
      <span className={rowStyles.slot}>{position}</span>
    </div>
  );
};
