export interface ILeaderboardEntry {
  id: string;
  nickname: string;
  score: number;
}

export interface ISubmitResult {
  id: string;
  onBoard: boolean;
  entries: ILeaderboardEntry[];
}


const URL = "/api/leaderboard";

export async function fetchLeaderboard(): Promise<ILeaderboardEntry[]> {
  const res = await fetch(URL);
  if (!res.ok) throw new Error("The leaderboard is unavailable right now.");
  return (await res.json()).entries;
}

export async function submitScore(nickname: string, score: number): Promise<ISubmitResult> {
  const res = await fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nickname, score }),
  });

  if (res.status === 429) throw new Error("Too many submissions. Try again later.");
  if (!res.ok) throw new Error("Couldn't submit your score. Try again.");

  return res.json();
}
