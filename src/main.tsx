import { App } from "./App";
import { FloatingCovers } from "./components/floating-covers/floating-covers";
import { SettingsButton } from "./components/settings-button/settings-button";
import { SettingsModal } from "./components/settings-modal/settings-modal";
import { ConfirmModal } from "./components/confirm-modal/confirm-modal";

const app = document.querySelector("#app");

app?.append(
  <FloatingCovers />,
  <App />,
  <SettingsButton />,
  <SettingsModal />,
  <ConfirmModal />,
);
