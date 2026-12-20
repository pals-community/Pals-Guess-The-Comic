import type { CoverWikiId, ICoverIssue } from "../../domain/types";
import { apiQuery, isCollection } from "./api";
import { dcClient, directUrl, marvelClient, proxyUrl } from "./clients";
import {
  COLLECTED_EDITION_PATTERN,
  INFINITY_COMIC_PATTERN,
  MAX_ROLLS,
  MEMBERS_LIMIT,
  MONTHS,
  UK_EDITION_PATTERN,
  VOL_ISSUE_TITLE_PATTERN,
} from "./constants";
import type { IMember, RollResult } from "./types";

const randomItem = <T>(items: T[]): T => {
  return items[Math.floor(Math.random() * items.length)];
};

const monthCategory = (id: CoverWikiId, year: number, month: string) => {
  return id === "dc"
    ? `Category:${year}, ${month} (Publication)`
    : `Category:${year}, ${month} Cover Date`;
};

async function rollOnce(id: CoverWikiId, year: number): Promise<RollResult> {
  const client = id === "dc" ? dcClient(proxyUrl(id), 0) : marvelClient(proxyUrl(id), 0);
  const directClient = id === "dc" ? dcClient(directUrl(id)) : marvelClient(directUrl(id));
  const month = randomItem(MONTHS);

  const data = await apiQuery<{ query: { categorymembers: IMember[] } }>(id, {
    list: "categorymembers",
    cmtitle: monthCategory(id, year, month),
    cmnamespace: "0",
    cmlimit: String(MEMBERS_LIMIT),
  });

  const members = data.query.categorymembers.filter((m) => {
    return VOL_ISSUE_TITLE_PATTERN.test(m.title);
  });

  if (!members.length) return { kind: "skip", reason: "empty-month" };
  const member = randomItem(members);

  if (id === "marvel" && INFINITY_COMIC_PATTERN.test(member.title))
    return { kind: "skip", reason: "infinity-comic" };
  if (id === "marvel" && UK_EDITION_PATTERN.test(member.title))
    return { kind: "skip", reason: "uk-edition" };
  if (id === "marvel" && COLLECTED_EDITION_PATTERN.test(member.title))
    return { kind: "skip", reason: "collection" };
  if (await isCollection(id, member.pageid)) return { kind: "skip", reason: "collection" };

  const getComic = (c: typeof client) => {
    return c.getComicById(member.pageid, {
      fields: ["title", "cover", "releaseDate", "coverVariants", "credits"],
    });
  };

  let comic;

  try {
    comic = await getComic(client);
  } catch {
    comic = await getComic(directClient);
  }

  if (!comic?.cover || !comic.title) return { kind: "skip", reason: "no-cover" };
  if (Number(comic.releaseDate?.releaseYear) !== year)
    return { kind: "skip", reason: "wrong-year" };

  const artists = (
    comic.coverVariants?.find((v) => {
      return v.coverNumber === 1;
    }) ?? comic.coverVariants?.[0]
  )?.artists;

  return {
    kind: "ok",
    issue: {
      pageId: member.pageid,
      title: comic.title,
      cover: comic.cover,
      year,
      artist: artists?.length ? artists.join(", ") : undefined,
      writer: comic.credits?.writers?.length ? comic.credits.writers.join(", ") : undefined,
      wiki: id,
      url: `${directUrl(id)}/wiki/${encodeURIComponent(comic.title.replace(/ /g, "_"))}`,
    },
  };
}

export async function pickRandomIssue(id: CoverWikiId, year: number): Promise<ICoverIssue> {
  const reasons: string[] = [];

  for (let roll = 0; roll < MAX_ROLLS; roll++) {
    const result = await rollOnce(id, year);

    if (result.kind === "ok") return result.issue;
    reasons.push(result.reason);
  }

  if (import.meta.env.DEV) console.warn(`pickRandomIssue skipped ${MAX_ROLLS} rolls:`, reasons);
  throw new Error(
    `Couldn't find a comic with a cover from ${year}. Try again or pick another year.`,
  );
}
