import { ultraReplaceChildren, ultraStyles } from "ultra-light-js";
import Drift from "drift-zoom";
import "drift-zoom/dist/drift-basic.css";
import { TileMask } from "./tile-mask";

const styles = ultraStyles(`
  
  .frame {
    position: relative;
    height: var(--cover-h, min(calc(100vh - 260px), 560px));
    aspect-ratio: 2 / 3;
    max-width: 100%;
    margin: 0 auto;
    overflow: hidden;
    background: #000;
    border: 4px solid #fff;
    border-radius: var(--radius-lg);
    box-shadow: 0 0 0 3px var(--ff-gold), 0 1px 24px 1px rgba(0, 0, 0, 0.6);
  }
  
  .image {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    user-select: none;
  }

`);

export type CoverSubscriber = (fn: (value: unknown) => void) => () => void;

export interface ICoverViewProps {
  src: () => string | null;
  fragments: number;
  revealed: () => Set<number>;
  subscribers: CoverSubscriber[];
  height?: string;
  overlay?: HTMLElement;
}

const tilesOf = ($mask: HTMLElement) => {
  return [...$mask.children].flatMap(($row) => {
    return [...$row.children] as HTMLElement[];
  });
};

export const CoverView = (props: ICoverViewProps) => {
  
  const masks = new Set<HTMLElement>();
  let snapping = false;

  const paintTiles = ($mask: HTMLElement) => {
    const shown = props.revealed();

    tilesOf($mask).forEach(($t, i) => {
      $t.style.opacity = snapping || !shown.has(i) ? "1" : "0";
    });
  };

  const paintAlt = ($img: HTMLElement) => {
    const shown = props.revealed();

    $img.setAttribute(
      "alt",
      `Comic cover to guess, ${Math.min(shown.size, props.fragments)} of ${props.fragments} pieces revealed`,
    );
  };

  const snapOpaque = () => {
    snapping = true;

    masks.forEach(($m) => {
      tilesOf($m).forEach(($t) => {
        $t.style.transition = "none";
        $t.style.opacity = "1";
      });
    });

    requestAnimationFrame(() => {
      snapping = false;

      masks.forEach(($m) => {
        paintTiles($m);

        tilesOf($m).forEach(($t) => {
          $t.style.removeProperty("transition");
        });
      });
    });
  };

  const paintSrc = ($img: HTMLElement) => {
    const src = props.src();

    if (!src) {
      if ($img.hasAttribute("src")) snapOpaque();
      $img.removeAttribute("src");
      $img.removeAttribute("data-zoom");

      return;
    }

    if ($img.getAttribute("src") === src) return;
    snapOpaque();
    $img.setAttribute("src", src);
    $img.setAttribute("data-zoom", src);
  };

  const maskProps = {
    count: props.fragments,
    subscribers: props.subscribers,
    paint: paintTiles,
    masks,
  };

  const mountDrift = ($img: HTMLElement) => {
    const drift = new Drift($img, {
      namespace: "cover",
      inlinePane: true,
      containInline: false,
      zoomFactor: 2.5,
      hoverDelay: 0,
      touchDelay: 150,
    });

    let enteredAt = -Infinity;

    const trackEnter = (e: MouseEvent) => {
      enteredAt = e.timeStamp;
    };

    const resetEnter = () => {
      enteredAt = -Infinity;
    };

    const openOnMove = (e: MouseEvent) => {
      if (drift.zoomPane.isShowing || e.timeStamp - enteredAt < 150) return;
      $img.dispatchEvent(new MouseEvent("mouseenter", e));
    };

    $img.addEventListener("mouseenter", trackEnter);
    $img.addEventListener("mouseleave", resetEnter);
    $img.addEventListener("mousemove", openOnMove);
    const { el, imgEl } = drift.zoomPane;

    const mirror = ($mask: HTMLElement) => {
      const sync = () => {
        $mask.style.width = imgEl.style.width;
        $mask.style.height = imgEl.style.height;
        $mask.style.transform = imgEl.style.transform;
      };

      const observer = new MutationObserver(sync);

      observer.observe(imgEl, { attributes: true, attributeFilter: ["style"] });
      sync();

      return () => {
        return observer.disconnect();
      };
    };

    const $zoomMask = (
      <TileMask {...maskProps} inline={{ inset: "auto", top: "0", left: "0" }} onMount={[mirror]} />
    );

    ultraReplaceChildren(el, ...(Array.from(el.children) as HTMLElement[]), $zoomMask);

    return () => {
      $zoomMask._cleanup?.();
      $zoomMask.remove();
      $img.removeEventListener("mouseenter", trackEnter);
      $img.removeEventListener("mouseleave", resetEnter);
      $img.removeEventListener("mousemove", openOnMove);
      drift.destroy();
    };
  };

  return (
    <div className={styles.frame} style={props.height ? `--cover-h: ${props.height}` : undefined}>
      <img
        alt="Comic cover to guess"
        draggable="false"
        referrerPolicy="no-referrer"
        className={styles.image}
        onMount={[paintSrc, paintAlt, mountDrift]}
        trigger={[
          { subscriber: props.subscribers, triggerFunction: paintSrc },
          { subscriber: props.subscribers, triggerFunction: paintAlt },
        ]}
      />
      <TileMask {...maskProps} />
      {props.overlay}
    </div>
  );
};
