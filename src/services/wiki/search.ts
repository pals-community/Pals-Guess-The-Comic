import type { WikiId } from "../../domain/types";
import { dcClient, directUrl, imageComicsClient, marvelClient, proxyUrl } from "./clients";
import {
  COLLECTION_CATEGORY,
  DIGITAL_EDITION_PATTERN,
  ISSUE_CATEGORY,
  SEARCH_LIMIT,
} from "./constants";
import type { Searcher } from "./types";

const fandomSearcher = (client: ReturnType<typeof dcClient>): Searcher => {
  return async (query) => {
    const comics = await client.getComic(query, {
      multiple: true,
      limit: SEARCH_LIMIT,
      includeCollections: true,
      fields: ["title"],
    });

    return comics.map((comic) => {
      return comic.title;
    });
  };
};

const imageComicsSearcher = (client: ReturnType<typeof imageComicsClient>): Searcher => {
  return async (query) => {
    const pages = await client.getPage(query, {
      categoriesOr: [ISSUE_CATEGORY, COLLECTION_CATEGORY],
      limit: SEARCH_LIMIT,
    });

    return pages.map((page) => {
      return page.title;
    });
  };
};

function withFallback(viaProxy: Searcher, viaDirect: Searcher): Searcher {
  return async (query) => {
    try {
      return await viaProxy(query);
    } catch {
      return await viaDirect(query);
    }
  };
}

const titleSearchers: Record<WikiId, Searcher> = {
  dc: withFallback(
    fandomSearcher(dcClient(proxyUrl("dc"), 0)),
    fandomSearcher(dcClient(directUrl("dc"))),
  ),
  marvel: withFallback(
    fandomSearcher(marvelClient(proxyUrl("marvel"), 0)),
    fandomSearcher(marvelClient(directUrl("marvel"))),
  ),
  imagecomics: withFallback(
    imageComicsSearcher(imageComicsClient(proxyUrl("imagecomics"), 0)),
    imageComicsSearcher(imageComicsClient(directUrl("imagecomics"))),
  ),
};

const normalizeForSearch = (text: string) => {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
};

function relevance(title: string, query: string): number {
  const t = normalizeForSearch(title);
  const q = normalizeForSearch(query);

  if (t === q) return 1000;
  if (t.startsWith(q)) return 500;
  const titleWords = new Set(t.split(" "));

  return q.split(" ").filter((word) => {
    return titleWords.has(word);
  }).length;
}

export async function searchTitles(id: WikiId, query: string): Promise<string[]> {
  const titles = (await titleSearchers[id](query)).filter((title): title is string => {
    return !!title && !DIGITAL_EDITION_PATTERN.test(title);
  });

  return titles.sort((a, b) => {
    return relevance(b, query) - relevance(a, query);
  });
}
