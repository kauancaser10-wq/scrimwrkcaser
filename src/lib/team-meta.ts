import { findChampion, championKey } from "@/lib/wildrift-champions";

export const TIERS = ["S+", "S", "A", "B", "C"] as const;
export type Tier = (typeof TIERS)[number];
export const MIN_TIER_PICKS = 5;
/** Team performance suggestion, not the game's global meta. Never grade a tiny sample. */
export function suggestedTier(picks: number, wins: number): Tier | null {
  if (picks < MIN_TIER_PICKS) return null;
  const rate = wins / picks;
  return rate >= .8 ? "S+" : rate >= .65 ? "S" : rate >= .5 ? "A" : rate >= .35 ? "B" : "C";
}
export function parseMatchups(input: string, ownKey: string): string[] {
  return [...new Set(input.split(",").map((name) => name.trim()).filter(Boolean).map((name) => {
    const champion = findChampion(name);
    if (!champion) throw new Error(`Campeão não encontrado: ${name}`);
    const key = championKey(champion.name);
    if (key === ownKey) throw new Error("O campeão não pode enfrentar ele mesmo.");
    return key;
  }))];
}
export function validateMatchups(good: string[], bad: string[]) {
  if (good.some((key) => bad.includes(key))) throw new Error("Um campeão não pode estar nas duas listas.");
}
export function validInviteFormat(code: string): boolean {
  return code.trim().length >= 12 && code.trim().length <= 128;
}
