import { ultraStyles } from "ultra-light-js";
import { navigateTo } from "../services/navigate";

const styles = ultraStyles(`
  .card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 18px;
    text-align: left;
    color: #fff;
    background: rgba(0, 0, 0, 0.3);
    border: 2px solid #fff;
    border-radius: var(--radius-lg);
    box-shadow: 0 2px 16px 1px rgba(0, 0, 0, 0.5);
  }
  .name {
    font-family: var(--display-face);
    font-size: 1.5rem;
    font-weight: 800;
    letter-spacing: .06em;
    text-transform: uppercase;
    color: var(--ff-gold);
  }
  .desc {
    font-size: .95rem;
    color: rgba(255, 255, 255, 0.85);
  }
`);

export const ModeCard = ({ name, desc, href }: { name: string; desc: string; href: string }) => {
  return (
    <button
      type="button"
      className={styles.card}
      onClick={() => {
        return navigateTo(href);
      }}
    >
      <span className={styles.name}>{name}</span>
      <span className={styles.desc}>{desc}</span>
    </button>
  );
};
