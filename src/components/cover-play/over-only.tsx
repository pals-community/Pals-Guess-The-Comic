import { ultraStyles } from "ultra-light-js";
import { isOver } from "../../store/game.store";
import { bound } from "../../ui/bound";

export const actionStyles = ultraStyles(`
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }
`);

const visibility = () => {
  return `visibility:${isOver() ? "visible" : "hidden"}`;
};

export const OverOnly = ({ className, children }: { className: string; children: Node | Node[] }) => {
  return (
    <div
      style={bound(visibility)}
      className={className}
    >
      {children}
    </div>
  );
};
