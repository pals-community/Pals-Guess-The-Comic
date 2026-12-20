import { UltraActivity } from "ultra-light-js";
import { SETTINGS_CONTEXT } from "../../store/settings.store";
import styles from "./settings-modal.module.css";
import { CoverCountField } from "./cover-count-field";
import { CloseIcon } from "../../ui/icons";

export function SettingsModal() {
  const onEscape = (e: KeyboardEvent) => {
    if (e.key === "Escape") SETTINGS_CONTEXT.closeSettings();
  };

  const listenEscape = () => {
    document.addEventListener("keydown", onEscape);

    return () => {
      return document.removeEventListener("keydown", onEscape);
    };
  };

  return (
    <UltraActivity
      component={
        <div
          className={styles.backdrop}
          onClick={(e) => {
            if (e.target === e.currentTarget) SETTINGS_CONTEXT.closeSettings();
          }}
          onMount={[listenEscape]}
        />
      }
      mode={{
        state: () => {
          return SETTINGS_CONTEXT.open.get();
        },
        subscriber: SETTINGS_CONTEXT.open.subscribe,
      }}
      type="display"
    >
      <div className={styles.panel}>
        <div className={styles.header}>
          <h2 className={styles.title}>Settings</h2>
          <button
            type="button"
            className={styles.close}
            aria-label="Close settings"
            onClick={() => {
              return SETTINGS_CONTEXT.closeSettings();
            }}
          >
            <CloseIcon />
          </button>
        </div>

        <CoverCountField
          labelText="Floating Covers"
          count={SETTINGS_CONTEXT.coverCount}
          onCountChange={SETTINGS_CONTEXT.setCoverCount}
        />
      </div>
    </UltraActivity>
  );
}
