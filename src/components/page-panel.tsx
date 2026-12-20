import { ultraStyles } from "ultra-light-js";
import Drift from "drift-zoom";
import "drift-zoom/dist/drift-basic.css";
import { GAME_STORE } from "../store/game.store";
import { loadFragment } from "../domain/fragments";

const STAGE_H = "min(calc(100vh - 230px), 560px)";

export const styles = ultraStyles(`
  .frame {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: ${STAGE_H};
    box-sizing: border-box;
    overflow: hidden;
    background: #000;
    border: 4px solid #fff;
    border-radius: var(--radius-lg);
    box-shadow: 0 0 0 3px var(--ff-gold), 0 1px 24px 1px rgba(0, 0, 0, 0.6);
  }
  .image {
    display: block;
    width: 100%;
    height: auto;
    max-width: 100%;
    max-height: 100%;
  }
  .badge {
    position: absolute;
    top: 10px;
    left: 10px;
    padding: 4px 12px;
    border-radius: 999px;
    border: 2px solid var(--ff-gold);
    font-family: var(--display-face);
    font-size: .95rem;
    font-weight: 800;
    letter-spacing: .08em;
    text-transform: uppercase;
    text-shadow: none;
    color: var(--ff-gold);
    background: var(--ff-gradient-dark);
    box-shadow: 0 0 12px rgba(255, 215, 0, 0.5), inset 0 1px 8px rgba(0, 0, 0, 0.4);
  }
`);

export function PagePanel() {
  
  let hintToken = "";

  const paintHint = ($node: HTMLElement) => {
    
    const $img = $node as HTMLImageElement;
    const currGuess = GAME_STORE.currentGuess.get();
    const board = GAME_STORE.board.get();

    if (!board) return;
    const hints = board.hints;
    const index = Math.min(currGuess, hints.length) - 1;

    hints.forEach(loadFragment);
    const altText = `Comic hint ${index + 1} of ${hints.length}`;

    if (!$img.getAttribute("src")) {
      $img.alt = "";
      $img.style.visibility = "hidden";
    } else {
      $img.alt = altText;
    }

    const hint = hints[index];
    const token = `${board.id}:${index}`;

    hintToken = token;

    loadFragment(hint)
    .then((url) => {
      if (hintToken !== token) return;
      $img.onload = () => {
        const ratio = $img.naturalWidth / $img.naturalHeight;
        $img.style.aspectRatio = String(ratio);
        $img.style.width = `min(100%, calc((${STAGE_H} - 8px) * ${ratio}))`;
        $img.style.height = "auto";
        $img.alt = altText;
        $img.style.visibility = "";
      };
      $img.src = url;
      $img.setAttribute("data-zoom", url);
    })
    .catch((err) => {
      console.error(err);
      if (hintToken !== token) return;
      $img.removeAttribute("src");
      $img.removeAttribute("data-zoom");
      $img.alt = "Couldn't load this hint";
      $img.style.visibility = "";
    });

  };

  let drift: Drift | undefined;

  const mountZoom = ($node: HTMLElement) => {
    
    paintHint($node);
    drift?.destroy();

    drift = new Drift($node, {
      inlinePane: true,
      containInline: false,
      zoomFactor: 2.5,
      hoverDelay: 0,
      touchDelay: 150,
    });

    return () => {
      drift?.destroy();
      drift = undefined;
    };

  };

  const badgeText = () => {
    const board = GAME_STORE.board.get();
    if (!board) return "";
    const total = board.hints.length;
    return `Hint ${Math.min(GAME_STORE.currentGuess.get(), total)} / ${total}`;
  };

  return (
    <div className={styles.frame}>
      <img
        alt=""
        style="visibility:hidden"
        className={styles.image}
        onMount={[mountZoom]}
        trigger={[
          {
            triggerFunction: paintHint,
            subscriber: [GAME_STORE.board.subscribe, GAME_STORE.currentGuess.subscribe],
          },
        ]}
      />
      <span aria-hidden="true" className={styles.badge}>
        {badgeText}
      </span>
    </div>
  );
}
