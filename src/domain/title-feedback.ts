//TYPES & INTERFACES
export interface IParsedTitle {
  series: string;
  volume?: number;
  issue?: number;
}

export type Direction = "match" | "higher" | "lower";

export interface ITitleFeedback {
  series: boolean;
  volume?: Direction;
  issue?: Direction;
}

//CONSTANTS

const TITLE_RE = /^(.+?)(?:\s+vol\.?\s*(\d+)(?:\s+#?(\d+))?)?$/i;

//HELPERS

export const normalize = (s: string) => {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
};

export function parseTitle(
  title: string
): IParsedTitle | null {

  const m = TITLE_RE.exec(title.trim());
  if (!m) return null;

  return {
    series: normalize(m[1]),
    volume: m[2] === undefined ? undefined : Number(m[2]),
    issue: m[3] === undefined ? undefined : Number(m[3]),
  };

}

const direction = (
  guess: number, 
  secret: number
): Direction => {
  return guess === secret ? "match" 
  : secret > guess 
    ? "higher" 
    : "lower";
};

export function compareTitles(
  guess: string, 
  secret: string
): ITitleFeedback | null {
  
  const g = parseTitle(guess);
  const s = parseTitle(secret);
  if (!g || !s || s.volume === undefined || s.issue === undefined) return null;

  return {
    series: g.series === s.series,
    volume: g.volume === undefined ? undefined : direction(g.volume, s.volume),
    issue: g.issue === undefined ? undefined : direction(g.issue, s.issue),
  };
  
}
