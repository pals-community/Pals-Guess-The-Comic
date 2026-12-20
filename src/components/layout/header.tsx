import { ultraStyles } from "ultra-light-js";
import { Logo } from "./logo";
import { Title } from "./title";

const styles = ultraStyles(`
  .header {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: clamp(10px, 3vw, 20px);
  }
`);

export const Header = () => {
  return (
    <header className={styles.header}>
      <Logo />
      <Title />
    </header>
  );
};
