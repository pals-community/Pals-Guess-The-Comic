import type { IBoard, IHint } from "./types";

const MAX_FRAGMENT_PX = 1600;

const fragmentCache = new WeakMap<IHint, Promise<string>>();

export function loadFragment(
  hint: IHint
): Promise<string> {

  const cached = fragmentCache.get(hint);
  if (cached) return cached;

  const { crop } = hint;

  const promise = !crop ? Promise.resolve(hint.src)
  : new Promise<string>((resolve, reject) => {

    const source = new Image();
    source.onerror = () => {
      return reject(new Error(`Failed to load ${hint.src}`));
    };

    source.onload = () => {

      const sx = Math.round(crop.x * source.naturalWidth);
      const sy = Math.round(crop.y * source.naturalHeight);
      const sw = Math.max(1, Math.round(crop.w * source.naturalWidth));
      const sh = Math.max(1, Math.round(crop.h * source.naturalHeight));
      const scale = Math.min(1, MAX_FRAGMENT_PX / Math.max(sw, sh));
      const canvas = document.createElement("canvas");

      canvas.width = Math.round(sw * scale);
      canvas.height = Math.round(sh * scale);

      canvas
      .getContext("2d")!
      .drawImage(source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((blob) => {
        if (blob) resolve(URL.createObjectURL(blob));
        else reject(new Error("Crop failed"));
      }, "image/webp");

    };

    source.src = hint.src;

  });

  promise.catch(() => {
    return fragmentCache.delete(hint);
  });

  fragmentCache.set(hint, promise);

  return promise;

}

export function releaseFragments(
  board: IBoard
) {

  for (const hint of board.hints) {
  
    const cached = fragmentCache.get(hint);
    if (!cached) continue; fragmentCache.delete(hint);

    cached
    .then(
      (url) => {
        if (url !== hint.src && url.startsWith("blob:")) URL.revokeObjectURL(url);
      },
      () => { },
    );

  }

}
