import type { UltraLightElement } from "ultra-light-js";
import styles from "./floating-covers.module.css";
import { laneLayout } from "./lane.logic";

export function Lane({ 
  src, 
  index 
}: { 
  src: string; 
  index: number 
}) {
  
  const { direction, laneStyle, coverStyle } = laneLayout(index);

  const mountImage = ($img: HTMLImageElement & UltraLightElement) => {
    const $wrap = $img.parentElement;

    const reveal = () => {
      return $wrap?.classList.add(styles.loaded);
    };

    $img.onload = reveal;

    $img.onerror = () => {
      $img._cleanup?.();
      $img.remove();
    };

    $img.src = src;
    if ($img.complete && $img.naturalWidth > 0) reveal();
  };

  return (
    <div
      className={[styles.lane, direction === "ltr" ? styles.driftLtr : styles.driftRtl]}
      style={laneStyle}
    >
      <div className={styles.coverWrap}>
        <img
          className={styles.cover}
          alt=""
          style={coverStyle}
          loading="eager"
          decoding="async"
          onMount={[mountImage]}
        />
      </div>
    </div>
  );
}
