import { z } from "zod";
import { findChampion } from "@/lib/wildrift-champions";
import type { Side } from "@/lib/scrims";
import { normalizePlayerStats, type PlayerStat } from "@/lib/player-stats";

const teamSchema = z.object({
  picks: z.array(z.string().max(80).nullable()).length(5),
  bans: z.array(z.string().max(80)).max(5),
  nicks: z.array(z.string().max(80).nullable()).max(5),
  kda: z.array(z.object({ kills: z.number().int().min(0).max(999).nullable(), deaths: z.number().int().min(0).max(999).nullable(), assists: z.number().int().min(0).max(999).nullable() }).strict().nullable()).max(5).optional(),
}).strict();
export const photoOutputSchema = z.object({ blue: teamSchema, red: teamSchema, warnings: z.array(z.string().max(300)).max(10) }).strict();
export const photoInputSchema = z.object({ image:z.string().max(15_000_000).regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/), side:z.enum(["Azul","Vermelho"]) }).strict();
export type PhotoOutput = z.infer<typeof photoOutputSchema>;
export type DraftReading = { ourPicks:string[]; enemyPicks:string[]; ourBans:string[]; enemyBans:string[]; nicks:string[]; playerStats:PlayerStat[]; warnings:string[] };
/** The chosen side is FPP NOVA. Opposing nicknames never leave this mapper. */
export function mapPhotoDraft(value: unknown, side: Side): DraftReading {
  const parsed = photoOutputSchema.parse(value);
  const ours = side === "Azul" ? parsed.blue : parsed.red;
  const enemies = side === "Azul" ? parsed.red : parsed.blue;
  const warnings = [...parsed.warnings];
  const champion = (name: string | null) => {
    if (!name?.trim()) return "";
    const found = findChampion(name);
    if (!found) warnings.push(`Não reconheci o campeão “${name}”. Confira esse campo.`);
    return found?.name ?? "";
  };
  return {
    ourPicks: ours.picks.map(champion), enemyPicks:enemies.picks.map(champion),
    ourBans:ours.bans.map(champion).filter(Boolean), enemyBans:enemies.bans.map(champion).filter(Boolean),
    nicks:ours.nicks.filter((nick):nick is string => typeof nick === "string").map((nick) => nick.trim()).filter(Boolean).slice(0,5),
    playerStats: normalizePlayerStats(ours.nicks.map((nick, index) => ({ nick: nick?.trim() ?? "", kills: ours.kda?.[index]?.kills ?? null, deaths: ours.kda?.[index]?.deaths ?? null, assists: ours.kda?.[index]?.assists ?? null }))),
    warnings,
  };
}
export function canApplyPhotoReading(expected: {side:Side; revision:number}, current:{side:Side; revision:number}) {
  return expected.side === current.side && expected.revision === current.revision;
}

/** An uncertain reading must not erase a pick the moderator already entered. */
export function mergeReadPicks(current: string[], detected: string[]): string[] {
  return Array.from({ length: 5 }, (_, index) => detected[index]?.trim() || current[index] || "");
}
