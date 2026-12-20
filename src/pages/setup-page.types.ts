import type { ICrop } from "../domain/types";

export interface ISlot {
  file?: File;
  url?: string;
  crop?: ICrop;
}

export interface IPoint {
  x: number;
  y: number;
}
