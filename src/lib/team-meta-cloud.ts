import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { findChampion, championKey } from "@/lib/wildrift-champions";
import { validateMatchups } from "@/lib/team-meta";

export type MetaStat = Database["public"]["Functions"]["team_meta_stats"]["Returns"][number];
export type Matchup = Database["public"]["Tables"]["champion_matchups"]["Row"];
export const metaQuery = queryOptions({ queryKey: ["team-meta"], queryFn: async () => {
  const { data, error } = await supabase.rpc("team_meta_stats");
  if (error) throw error;
  return data;
}});
export const matchupsQuery = queryOptions({ queryKey: ["champion-matchups"], queryFn: async () => {
  const rows: Matchup[] = [];
  for (;;) {
    const { data, error } = await supabase.from("champion_matchups").select("*").order("champion_key").range(rows.length, rows.length + 999);
    if (error) throw error;
    if (!data.length) return rows;
    rows.push(...data);
  }
}});
export async function saveMatchup(row: Matchup) {
  validateMatchups(row.good_against, row.bad_against);
  for (const key of [row.champion_key, ...row.good_against, ...row.bad_against]) {
    const champion = findChampion(key);
    if (!champion || championKey(champion.name) !== key) throw new Error("Campeão inválido.");
  }
  const { error } = await supabase.from("champion_matchups").upsert(row);
  if (error) throw error;
}
