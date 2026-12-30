import { z } from "zod";

const count = z.number().int().min(0).max(999).nullable();
export const playerStatSchema = z.object({
  nick: z.string().trim().max(80), kills: count, deaths: count, assists: count,
}).strict();
export type PlayerStat = z.infer<typeof playerStatSchema>;
export const emptyPlayerStats = (): PlayerStat[] => Array.from({ length: 5 }, () => ({ nick: "", kills: null, deaths: null, assists: null }));
export function normalizePlayerStats(value: unknown): PlayerStat[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 5).flatMap((raw) => {
    const parsed = playerStatSchema.safeParse(raw);
    return parsed.success && parsed.data.nick ? [parsed.data] : [];
  });
}
export function kda(kills: number, deaths: number, assists: number): number {
  return (kills + assists) / Math.max(1, deaths);
}
export function completePlayerStat(stat: PlayerStat): boolean {
  return !!stat.nick.trim() && stat.kills !== null && stat.deaths !== null && stat.assists !== null;
}
export function hasDuplicatePlayers(stats: PlayerStat[]): boolean {
  const names = stats.map((stat) => stat.nick.trim().toLowerCase()).filter(Boolean);
  return new Set(names).size !== names.length;
}