import type { CoverWikiId } from "../../domain/types";
import { directUrl, proxyUrl } from "./clients";
import { COLLECTION_CATEGORY } from "./constants";
import type { ApiQuery } from "./types";

export class RateLimitedError extends Error {
  constructor() {
    super("The wiki is rate limiting requests. Try again in a moment.");
  }
}

export async function apiQuery<T>(id: CoverWikiId, params: ApiQuery): Promise<T> {
  const qs = new URLSearchParams({ action: "query", format: "json", origin: "*", ...params });
  const viaProxy = fetch(`${proxyUrl(id)}/api.php?${qs}`);
  let res: Response;

  try {
    res = await viaProxy;
    if (!res.ok) throw new Error(String(res.status));
  } catch {
    res = await fetch(`${directUrl(id)}/api.php?${qs}`);
  }

  if (res.status === 429) throw new RateLimitedError();
  if (!res.ok) throw new Error(`Wiki request failed (${res.status})`);

  return res.json();
}

export async function isCollection(id: CoverWikiId, pageId: number): Promise<boolean> {
  const data = await apiQuery<{
    query: { pages: Record<string, { categories?: { title: string }[] }> };
  }>(id, {
    prop: "categories",
    pageids: String(pageId),
    clcategories: COLLECTION_CATEGORY,
  });

  return Object.values(data.query.pages).some((p) => {
    return (p.categories?.length ?? 0) > 0;
  });
}
