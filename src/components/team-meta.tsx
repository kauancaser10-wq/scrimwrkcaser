import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { toast } from "sonner";
import { ChampionLabel, ChampionPortrait } from "@/components/champion-portrait";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { WILD_RIFT_CHAMPIONS, championKey, findChampion } from "@/lib/wildrift-champions";
import { PICK_LANES, pct } from "@/lib/scrims";
import { metaQuery, matchupsQuery, saveMatchup, type MetaStat, type Matchup } from "@/lib/team-meta-cloud";
import { MIN_TIER_PICKS, TIERS, suggestedTier, parseMatchups, validateMatchups } from "@/lib/team-meta";

const control = "rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-ring";
const button = `${control} cursor-pointer font-semibold hover:bg-card-hover disabled:opacity-50`;
function nameFor(key: string) { return findChampion(key)?.name ?? key; }
function Responses({ title, keys }: { title: string; keys: string[] }) {
  return <section className="rounded-xl border border-border bg-background p-3"><h3 className="mb-3 text-sm font-semibold">{title}</h3><div className="flex flex-wrap gap-3">{keys.length ? keys.map((key) => <ChampionLabel key={key} name={nameFor(key)} />) : <p className="text-xs text-muted-foreground">Ainda não configurado.</p>}</div></section>;
}
function ChampionDetails({ name, stats, matchup, editable }: { name: string; stats?: MetaStat; matchup?: Matchup; editable: boolean }) {
  const key = championKey(name);
  const [good, setGood] = useState((matchup?.good_against ?? []).map(nameFor).join(", "));
  const [bad, setBad] = useState((matchup?.bad_against ?? []).map(nameFor).join(", "));
  const client = useQueryClient();
  const save = useMutation({ mutationFn: async () => {
    const goodKeys = parseMatchups(good, key);
    const badKeys = parseMatchups(bad, key);
    validateMatchups(goodKeys, badKeys);
    await saveMatchup({ champion_key: key, good_against: goodKeys, bad_against: badKeys });
  }, onSuccess: async () => { await client.invalidateQueries({ queryKey: matchupsQuery.queryKey }); toast.success("Respostas salvas para o time."); }, onError: (error) => toast.error(error instanceof Error && !('code' in error) ? error.message : "Não foi possível salvar as respostas.") });
  return <div className="grid gap-4">
    <ChampionLabel name={name} />
    <p className="text-sm text-muted-foreground">{stats ? `${stats.our_picks} picks nossos · ${stats.our_wins} vitórias · ${stats.our_picks - stats.our_wins} derrotas · ${stats.our_picks ? `${pct(stats.our_wins,stats.our_picks)}% WR` : "WR —"} · ${stats.games_banned} jogos com ban` : "Ainda sem jogos registrados com este campeão."}</p>
    <Responses title="Bom contra" keys={matchup?.good_against ?? []} />
    <Responses title="Ruim contra" keys={matchup?.bad_against ?? []} />
    <p className="text-xs text-muted-foreground">Respostas definidas pelo time, não calculadas automaticamente. “Bom contra” indica adversários favoráveis para {name}; “Ruim contra” indica respostas fortes contra ele.</p>
    {editable && <form onSubmit={(e) => { e.preventDefault(); save.mutate(); }} className="grid gap-3 border-t border-border pt-4">
      <h3 className="text-sm font-semibold">Configurar respostas</h3>
      <label className="grid gap-2 text-xs">Bom contra — nomes separados por vírgula<input className={control} value={good} onChange={(e) => setGood(e.target.value)} placeholder="Ex: Yasuo, Yone" /></label>
      <label className="grid gap-2 text-xs">Ruim contra — nomes separados por vírgula<input className={control} value={bad} onChange={(e) => setBad(e.target.value)} placeholder="Ex: Poppy, Nunu, Skarner, Vi" /></label>
      <button type="submit" className={button} disabled={save.isPending}>{save.isPending ? "Salvando…" : "Salvar respostas"}</button>
    </form>}
  </div>;
}
function Card({ name, stats, matchup, onClick }: { name: string; stats?: MetaStat; matchup?: Matchup; onClick: () => void }) {
  return <button type="button" aria-label={`Ver ${name}`} onClick={onClick} className="flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-xl border border-border bg-background p-3 text-center hover:border-primary hover:bg-card-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
    <ChampionPortrait name={name} size={64} /><span className="text-sm font-semibold">{name}</span>
    <span className="text-xs text-muted-foreground">{stats?.our_picks ? `${stats.our_picks} picks · ${stats.our_wins}V / ${stats.our_picks-stats.our_wins}D` : "Sem picks nossos"}</span>
    <span className="text-xs text-win">{stats?.our_picks ? `${pct(stats.our_wins,stats.our_picks)}% WR` : "WR —"}</span>
    <span className="text-[0.65rem] text-muted-foreground">{stats?.games_banned ?? 0} bans · {stats?.games_appeared ?? 0} aparições</span>
    {matchup && <span className="text-[0.65rem] text-side-blue">Ver respostas</span>}
  </button>;
}
export function TeamMetaPanel() {
  const { data: stats } = useSuspenseQuery(metaQuery);
  const { data: matchups } = useSuspenseQuery(matchupsQuery);
  const route = getRouteApi("/_authenticated/");
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const [selected, setSelected] = useState<string | null>(null);
  const query = search.metaQuery ?? "";
  const lane = PICK_LANES.find((item) => item === search.metaLane) ?? "Todas";
  const entries = useMemo(() => {
    const catalog = new Map(WILD_RIFT_CHAMPIONS.map((c) => [championKey(c.name), c]));
    const keys = new Set([...catalog.keys(), ...stats.map((c) => c.champion_key)]);
    return [...keys].map((key) => ({ key, champion: catalog.get(key), stat: stats.find((s) => s.champion_key === key), matchup: matchups.find((m) => m.champion_key === key) })).filter((entry) => (lane === "Todas" || entry.champion?.lanes.includes(lane)) && championKey(entry.champion?.name ?? entry.stat?.champion_name ?? entry.key).includes(championKey(query))).sort((a,b) => (b.stat?.our_picks ?? 0)-(a.stat?.our_picks ?? 0));
  }, [stats,matchups,query,lane]);
  const selectedStat = stats.find((s) => s.champion_key === selected);
  const selectedMatchup = matchups.find((m) => m.champion_key === selected);
  const group = (tier: string) => entries.filter((e) => (suggestedTier(e.stat?.our_picks ?? 0, e.stat?.our_wins ?? 0) ?? "Sem amostra") === tier);
  const renderCards = (items: typeof entries) => <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">{items.map((entry) => <Card key={entry.key} name={entry.champion?.name ?? entry.stat?.champion_name ?? entry.key} {...(entry.stat ? { stats: entry.stat } : {})} {...(entry.matchup ? { matchup: entry.matchup } : {})} onClick={() => setSelected(entry.key)} />)}</div>;
  return <div className="grid gap-5">
    <div><h2 className="text-xl font-bold">Meta & Tier List — FPP NOVA</h2><p className="mt-2 text-sm text-muted-foreground">Sugestões do desempenho do nosso time, não do meta global. Atualizam quando você registra, importa ou exclui scrims.</p></div>
    <div className="rounded-xl border border-border bg-background p-4 text-sm"><strong>Como os tiers são sugeridos</strong><p className="mt-2 text-muted-foreground">Mínimo de {MIN_TIER_PICKS} picks nossos por campeão. WR: S+ ≥ 80%, S ≥ 65%, A ≥ 50%, B ≥ 35%, C abaixo de 35%. Só vitórias nos nossos picks definem o tier; bans e jogos contra aparecem como contexto.</p><p className="mt-2 text-xs text-warn">Poucos jogos podem mudar bastante o resultado. Sem 5 picks, fica em “Sem amostra”.</p></div>
    {!stats.length && <p className="rounded-lg border border-border p-3 text-sm text-muted-foreground">Ainda sem dados de campeões nas scrims. Registre seus jogos para começar a formar os tiers.</p>}
    <input type="search" aria-label="Pesquisar no meta" value={query} onChange={(e) => navigate({ to: ".", search: (prev) => { const { metaQuery: _old, ...rest } = prev; return { ...rest, ...(e.target.value ? { metaQuery: e.target.value } : {}) }; }, replace: true })} className={control} placeholder="Pesquisar campeão…" />
    <div role="group" aria-label="Rotas no meta" className="flex flex-wrap gap-2">{["Todas",...PICK_LANES].map((item) => <button key={item} className={button} aria-pressed={lane===item} onClick={() => navigate({ to: ".", search: (prev) => { const { metaLane: _old, ...rest } = prev; return { ...rest, ...(item !== "Todas" ? { metaLane:item } : {}) }; }, replace:true })}>{item}</button>)}</div>
    {TIERS.map((tier) => <section key={tier} className="rounded-xl border border-border p-3"><h3 className="mb-3 text-lg font-bold text-side-blue">Tier {tier}</h3>{group(tier).length ? renderCards(group(tier)) : <p className="text-xs text-muted-foreground">Nenhum campeão neste tier com os filtros atuais.</p>}</section>)}
    <details open={Boolean(query)} className="rounded-xl border border-border p-3"><summary className="cursor-pointer text-sm font-semibold">Sem amostra — {group("Sem amostra").length} campeões</summary><p className="my-3 text-xs text-muted-foreground">Menos de 5 picks nossos. Você já pode consultar as respostas.</p>{renderCards(group("Sem amostra"))}</details>
    {!entries.length && <p className="text-sm text-muted-foreground">Nenhum campeão encontrado.</p>}
    <Dialog open={selected!==null} onOpenChange={(open) => !open && setSelected(null)}><DialogContent className="max-h-[90dvh] overflow-y-auto rounded-xl bg-card"><DialogHeader><DialogTitle>{selected ? nameFor(selected) : "Campeão"}</DialogTitle><DialogDescription>Resultados e confrontos do time.</DialogDescription></DialogHeader>{selected && <ChampionDetails key={selected} name={nameFor(selected)} {...(selectedStat ? { stats:selectedStat } : {})} {...(selectedMatchup ? { matchup:selectedMatchup } : {})} editable={false} />}</DialogContent></Dialog>
  </div>;
}
export function MatchupSettings() {
  const [open,setOpen] = useState(false);
  const [selected,setSelected] = useState<string | null>(null);
  const [query,setQuery] = useState("");
  const { data: matchups, isPending, isError, refetch } = useQuery({ ...matchupsQuery, enabled:open });
  const matchup = matchups?.find((m) => m.champion_key === selected);
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><button className={button}>Respostas dos campeões</button></DialogTrigger><DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto rounded-xl bg-card"><DialogHeader><DialogTitle>Configurar respostas dos campeões</DialogTitle><DialogDescription>Escolha um campeão e defina seus confrontos para o time.</DialogDescription></DialogHeader>
    {isPending ? <p>Carregando respostas…</p> : isError ? <div><p>Não foi possível carregar as respostas.</p><button className={button} onClick={() => refetch()}>Tentar novamente</button></div> : selected ? <><button className={button} onClick={() => setSelected(null)}>Escolher outro campeão</button><ChampionDetails key={selected} name={nameFor(selected)} {...(matchup ? { matchup } : {})} editable /></> : <><input type="search" aria-label="Pesquisar respostas" className={control} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Pesquisar campeão…" /><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{WILD_RIFT_CHAMPIONS.filter((c) => championKey(c.name).includes(championKey(query))).map((c) => <button className={button} key={c.name} aria-label={`Configurar ${c.name}`} onClick={() => setSelected(championKey(c.name))}><ChampionLabel name={c.name} /></button>)}</div></>}
  </DialogContent></Dialog>;
}
