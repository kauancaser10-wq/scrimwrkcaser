import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { pct } from "@/lib/scrims";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export const playerRankingsQuery = { queryKey: ["team-player-rankings"], queryFn: async () => {
  const { data, error } = await supabase.rpc("team_player_rankings");
  if (error) throw error;
  return data;
} };
export function TeamPlayerRankings() {
  const [open, setOpen] = useState(false);
  const { data, isPending, isError, refetch, isFetching } = useQuery({ ...playerRankingsQuery, enabled: open });
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><button type="button" className="rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold hover:bg-card-hover">Ranking do time</button></DialogTrigger><DialogContent className="max-h-[90dvh] overflow-y-auto rounded-xl bg-card sm:max-w-2xl"><DialogHeader><DialogTitle>Ranking dos jogadores — FPP NOVA</DialogTitle><DialogDescription>Ordenado por KDA das partidas completas do período: (abates + assistências) ÷ mortes. Com zero mortes, usamos divisor 1. Desempate por jogos. Nicks diferentes são separados; confira a grafia antes de salvar.</DialogDescription></DialogHeader>
    <button type="button" disabled={isFetching} onClick={() => refetch()} className="rounded-lg border border-border p-2 text-sm">Atualizar ranking</button>
    {isPending ? <p>Carregando ranking…</p> : isError ? <p role="alert" className="text-loss">Não foi possível carregar o ranking.</p> : data?.length ? <div className="overflow-x-auto"><table className="w-full min-w-[430px] text-left text-sm"><thead><tr>{["#", "Jogador", "KDA", "Jogos", "Vitórias", "WR"].map((label) => <th key={label} className="border-b border-border p-2">{label}</th>)}</tr></thead><tbody>{data.map((row, index) => <tr key={row.nick}><td className="p-2">{index + 1}</td><td className="break-words p-2 font-semibold">{row.nick}</td><td className="p-2 text-primary">{Number(row.kda).toFixed(2)}</td><td className="p-2">{row.games}</td><td className="p-2">{row.wins}</td><td className="p-2">{pct(row.wins, row.games)}%</td></tr>)}</tbody></table></div> : <p className="rounded-lg border border-border p-3 text-sm text-muted-foreground">Ainda não há KDA completo registrado. Leia uma foto com placar ou preencha os cinco jogadores antes de salvar; partidas antigas sem KDA não recebem valores inventados.</p>}
    <p className="text-xs text-muted-foreground">Só entram jogadores com nick, abates, mortes e assistências preenchidos. Este ranking não é a tier list dos campeões.</p>
  </DialogContent></Dialog>;
}