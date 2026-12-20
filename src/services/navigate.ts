import { ultraNavigate } from "ultra-light-js";

const DEPTH: Record<string, number> = {
  "/": 0,
  "/custom": 1,
  "/cover": 1,
  "/play": 2,
  "/cover/play": 2,
  "/cover/room": 2,
  "/leaderboard": 2,
  "/cover/room/play": 3,
};

let pending: string | null = null;
let latest: ViewTransition | null = null;

export function navigateTo(href: string) {
  
  const from = pending ?? location.pathname;

  if (from === href) return;

  if (!document.startViewTransition 
    || matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    ultraNavigate({ href });
    return;
  }

  const root = document.documentElement;

  root.classList.add("nav");
  root.classList.toggle("nav-back", (DEPTH[href] ?? 0) < (DEPTH[from] ?? 0));
  pending = href;

  const transition = document.startViewTransition(() => {
    if (pending === href) pending = null;
    ultraNavigate({ href });
  });

  latest = transition;
  transition.ready.catch(() => {});

  transition.finished.finally(() => {
    if (latest === transition) root.classList.remove("nav", "nav-back");
  });
  
}
