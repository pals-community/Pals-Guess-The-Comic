import { ultraReplaceChildren, ultraStyles } from "ultra-light-js";
import { isRankedActive } from "../../store/ranked.store";

const styles = ultraStyles(`
  .title {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    align-content: center;
    min-height: 80px;
    margin: 0 0 16px;
    padding: 8px 12px;
    font-family: var(--display-face);
    font-size: clamp(2.8rem, 11vw, 4.4rem);
    font-weight: 800;
    font-style: italic;
    letter-spacing: .05em;
    line-height: 1;
    text-transform: uppercase;
    text-align: center;
    text-wrap: balance;
    color: var(--ff-gold);
    transform: rotate(-2deg);
    animation: titleSlamIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) backwards, titleBob 4.2s ease-in-out 0.8s infinite;
    text-shadow: -3px -3px 0 var(--ff-navy), 3px -3px 0 var(--ff-navy), -3px 3px 0 var(--ff-navy), 3px 3px 0 var(--ff-navy), 0 -3px 0 var(--ff-navy), 0 3px 0 var(--ff-navy), -3px 0 0 var(--ff-navy), 3px 0 0 var(--ff-navy), 6px 7px 0 var(--ff-red), 7px 8px 0 #000;
  }
  .badge {
    margin-left: .4em;
    font-size: .45em;
    letter-spacing: .12em;
    color: var(--ff-red-hi);
  }
  .subtitle {
    flex-basis: 100%;
    margin-top: -.1em;
    font-size: .45em;
    letter-spacing: .12em;
    color: var(--ff-red-hi);
  }
`);

const badgeFor = (path: string) => {
  if (path.startsWith("/cover/room")) return "with Friends";
  if (path === "/cover/play" && isRankedActive()) return "Ranked";

  return "";
};

export const Title = () => {
  const mountTitle = ($h: HTMLElement) => {
    const sync = () => {
      const title =
        location.pathname.startsWith("/cover") || location.pathname === "/leaderboard"
          ? "Guess the Cover"
          : "Guess the Comic";

      const badge = badgeFor(location.pathname);
      const badgeClass = badge === "Ranked" ? styles.badge : styles.subtitle;

      ultraReplaceChildren(
        $h,
        <span>{title}</span>,
        badge ? <span className={badgeClass}>{badge}</span> : null,
      );
    };

    sync();
    window.addEventListener("popstate", sync);

    return () => {
      return window.removeEventListener("popstate", sync);
    };
  };

  return (
    <h1 className={styles.title} onMount={[mountTitle]}>
      Guess the Comic
    </h1>
  );
};
