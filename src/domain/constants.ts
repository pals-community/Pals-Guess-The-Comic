import type { WikiId } from "./types";

export const TOTAL_GUESSES = 6;

export const COVER_FRAGMENTS_DEFAULT = 9;

export const COVER_FRAGMENT_CHOICES = [4, 6, 9, 12, 16];

export const COVER_HIDDEN_FRAGMENT = 0;

export const COVER_MIN_YEAR = 1938;

export const COVER_DEFAULT_YEAR = 1990;

export const KILLER_MOTH_LEGO = "/avatars/hayden.png";

export const AMIN_AVATAR = "/avatars/amin.webp";

export const SETTINGS_STORAGE_KEY = "pals-game:settings";

export const NICKNAME_STORAGE_KEY = "pals-game:nickname";

export const NICKNAME_MAX_LENGTH = 16;

export const MIN_COVERS = 0;

export const MAX_COVERS = 200;

export const DEFAULT_COVER_COUNT = 50;

export const WIKI_LABELS: Record<WikiId, string> = {
  dc: "DC",
  marvel: "Marvel",
  imagecomics: "Image Comics",
};

export interface IBadgeData {
  side: "left" | "right";
  avatar: string;
  alt: string;
  label: string;
  name: string;
}

export const DEV_BADGE: IBadgeData = {
  side: "left",
  avatar: AMIN_AVATAR,
  alt: "Amin Almighty Pérez, the Wizard",
  label: "Developed by",
  name: "Amín Pérez",
};

export const HOST_BADGE: IBadgeData = {
  side: "right",
  avatar: KILLER_MOTH_LEGO,
  alt: "Killer Moth, host of Hayden's Hideout",
  label: "Hosted by",
  name: "Hayden's Hideout",
};
