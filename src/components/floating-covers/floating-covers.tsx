import { ultraReplaceChildren } from "ultra-light-js";
import styles from "./floating-covers.module.css";
import { Lane } from "./lane";
import { pickRandom } from "../../domain/utils";
import { SETTINGS_CONTEXT } from "../../store/settings.store";
import { COVERS_POOL, loadCovers } from "../../store/covers.store";

export function FloatingCovers() {
  const paintLanes = ($div: HTMLElement) => {
    ultraReplaceChildren(
      $div,
      ...pickRandom(COVERS_POOL.get(), SETTINGS_CONTEXT.coverCount.get()).map((src, index) => {
        return <Lane src={src} index={index} />;
      }),
    );
  };

  return (
    <div
      className={styles.layer}
      onMount={[
        () => {
          return void loadCovers();
        },
        paintLanes,
      ]}
      trigger={[
        { subscriber: COVERS_POOL.subscribe, triggerFunction: paintLanes },
        { subscriber: SETTINGS_CONTEXT.coverCount.subscribe, triggerFunction: paintLanes },
      ]}
    />
  );
}
