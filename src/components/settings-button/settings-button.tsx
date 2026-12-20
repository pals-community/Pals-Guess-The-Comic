import { SETTINGS_CONTEXT } from "../../store/settings.store";
import { GearIcon } from "../../ui/icons";
import styles from "./settings-button.module.css";

export function SettingsButton() {
  return (
    <button
      type="button"
      className={styles.gearButton}
      aria-label="Open settings"
      onClick={() => {
        return SETTINGS_CONTEXT.openSettings();
      }}
    >
      <GearIcon />
    </button>
  );
}
