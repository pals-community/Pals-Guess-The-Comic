import type { WikiId } from "../../domain/types";

export const SEARCH_LIMIT = 30;

export const ISSUE_CATEGORY = "Category:Comics";

export const COLLECTION_CATEGORY = "Category:Collected Editions";

export const FANDOM_HOSTS: Record<WikiId, string> = {
  dc: "dc.fandom.com",
  marvel: "marvel.fandom.com",
  imagecomics: "imagecomics.fandom.com",
};

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const MAX_ROLLS = 5;

export const MEMBERS_LIMIT = 500;

export const VOL_ISSUE_TITLE_PATTERN = / Vol \d+ \d+$/;

export const UK_EDITION_PATTERN = /\(UK\)/i;

export const DIGITAL_EDITION_PATTERN = /\(Digital\)\s*$/i;

export const COLLECTED_EDITION_PATTERN =
  /epic collection|omnibus|masterworks|ultimate collection|complete collection|trade paperback|hardcover|\bTPB\b|\bHC\b|collected edition/i;

export const INFINITY_COMIC_PATTERN = /infinity comic/i;
