import { ultraCompState, type IUltraCompStateStateful } from "ultra-light-js";
import {
  DEFAULT_COVER_COUNT,
  MAX_COVERS,
  MIN_COVERS,
  SETTINGS_STORAGE_KEY,
} from "../domain/constants";

export interface ISettingsCTX {
  coverCount: IUltraCompStateStateful<number>;
  open: IUltraCompStateStateful<boolean>;
  persist: () => void;
  setCoverCount: (value: number) => void;
  openSettings: () => void;
  closeSettings: () => void;
}

const initialCoverCount = (function (): number {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    const value = raw ? Number(JSON.parse(raw).coverCount) : NaN;
    return Number.isFinite(value)
    ? Math.min(MAX_COVERS, Math.max(MIN_COVERS, Math.round(value)))
    : DEFAULT_COVER_COUNT;
  } catch {
    return DEFAULT_COVER_COUNT;
  }
})();

export const SETTINGS_CONTEXT: ISettingsCTX = ultraCompState({
  
  coverCount: initialCoverCount,

  open: false,

  persist: (comp: ISettingsCTX) => {
    try {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({ coverCount: comp.coverCount.get() }),
      );
    } catch {}
  },

  setCoverCount: (comp: ISettingsCTX, value: number) => {
    comp.coverCount.set(Math.min(MAX_COVERS, Math.max(MIN_COVERS, Math.round(value))));
    comp.persist();
  },

  openSettings: (comp: ISettingsCTX) => {
    return comp.open.set(true);
  },

  closeSettings: (comp: ISettingsCTX) => {
    return comp.open.set(false);
  },
  
});
