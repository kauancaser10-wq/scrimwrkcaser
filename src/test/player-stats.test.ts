import { expect, it } from "vitest";
import { completePlayerStat, kda, normalizePlayerStats } from "@/lib/player-stats";
it("computes KDA using kills, assists and deaths without dividing by zero", () => {
  expect(kda(8, 4, 12)).toBe(5);
  expect(kda(8, 0, 12)).toBe(20);
});
it("does not turn unreadable scores into zero or count incomplete players", () => {
  const result = normalizePlayerStats([{ nick: " FPP Caser ", kills: 8, deaths: null, assists: 12 }]);
  expect(result).toEqual([{ nick: "FPP Caser", kills: 8, deaths: null, assists: 12 }]);
  expect(result[0] && completePlayerStat(result[0])).toBe(false);
  expect(completePlayerStat({ nick: "Caser", kills: 0, deaths: 0, assists: 0 })).toBe(true);
});
it("rejects invalid counts and keeps at most five players", () => {
  expect(normalizePlayerStats([{ nick: "Caser", kills: -1, deaths: 2, assists: 3 }])).toEqual([]);
  expect(normalizePlayerStats(Array(7).fill({ nick: "Caser", kills: 1, deaths: 2, assists: 3 }))).toHaveLength(5);
});