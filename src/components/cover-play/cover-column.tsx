import { ultraStyles } from "ultra-light-js";

export const columnStyles = ultraStyles(`
  .root {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
  }
`);

export const CoverColumn = ({ className = "", children }: { className?: string; children: Node | Node[] }) => {
  return <div className={[columnStyles.root, className]}>{children}</div>;
};
