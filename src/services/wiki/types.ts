import type { ICoverIssue } from "../../domain/types";

export type Searcher = (query: string) => Promise<(string | undefined)[]>;

export type ApiQuery = Record<string, string>;

export interface IMember {
  pageid: number;
  title: string;
}

export type RollResult =
  | { kind: "ok"; issue: ICoverIssue }
  | {
      kind: "skip";
      reason:
        "empty-month" | "collection" | "no-cover" | "wrong-year" | "infinity-comic" | "uk-edition";
    };
