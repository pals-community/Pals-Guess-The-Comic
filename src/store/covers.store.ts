import { ultraCompState, type IUltraCompStateStateful } from "ultra-light-js";

const covers: { pool: IUltraCompStateStateful<string[]> } = ultraCompState({
  pool: [] as string[],
});

export const COVERS_POOL = covers.pool;

export async function loadCovers(): Promise<void> {
  try {
    const response = await fetch("/covers/manifest.json", { cache: "no-store" });

    if (!response.ok) return;
    const manifest = (await response.json()) as { covers?: string[] };

    COVERS_POOL.set(Array.isArray(manifest.covers) ? manifest.covers : []);
  } catch {}
}
