import { ultraStyles } from "ultra-light-js";
import { HostedBy } from "../hosted-by/hosted-by";
import { DevBy } from "../dev-by/dev-by";
import { Header } from "./header";

const styles = ultraStyles(`
  .main {
    display: flex;
    flex-direction: column;
    gap: 18px;
    width: min(600px, 100%);
  }
`);

export function Layout({ children }: { children: Node }) {
  return (
    <main className={styles.main}>
      <Header />
      {children}
      <HostedBy />
      <DevBy />
    </main>
  );
}
