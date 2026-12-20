import type { ICrop } from "../domain/types";
import type { IPoint } from "./setup-page.types";

const MIN_CROP = 0.02;

const clamp01 = (n: number) => {
  return Math.min(1, Math.max(0, n));
};

export function toStagePoint(ev: PointerEvent, box: DOMRect): IPoint {
  return {
    x: clamp01((ev.clientX - box.left) / box.width),
    y: clamp01((ev.clientY - box.top) / box.height),
  };
}

export function cropBetween(a: IPoint, b: IPoint): ICrop {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.abs(b.x - a.x),
    h: Math.abs(b.y - a.y),
  };
}

export function isTinyCrop(crop: ICrop): boolean {
  return crop.w < MIN_CROP || crop.h < MIN_CROP;
}
