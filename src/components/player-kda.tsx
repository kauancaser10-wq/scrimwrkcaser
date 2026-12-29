import { PICK_LANES } from "@/lib/scrims";
import type { PlayerStat } from "@/lib/player-stats";

export function PlayerKda({ values, onChange, game }: { values: PlayerStat[]; onChange: (values: PlayerStat[]) => void; game: number }) {
  const update = (index: number, key: keyof PlayerStat, value: string) => {
    onChange(values.map((row, i) => i !== index ? row : { ...row, [key]: key === "nick" ? value : value === "" ? null : Number(value) }));
  };
  return <section className="my-3 rounded-xl border border-border p-3" aria-label={`KDA da FPP — Jogo ${game}`}>
    <h3 className="text-sm font-semibold">KDA dos jogadores da FPP</h3>
    <p className="my-2 text-xs text-muted-foreground">Abates / mortes / assistências. Confira o nick e a linha da foto; deixe vazio o que não aparece. Dados incompletos não entram no ranking.</p>
    <div className="grid gap-3">{values.map((row, index) => <div key={index} className="grid min-w-0 grid-cols-3 gap-2 rounded-lg bg-background p-2 sm:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
      <label className="col-span-3 grid min-w-0 gap-1 text-xs text-muted-foreground sm:col-span-1">Nick {PICK_LANES[index]}<input aria-label={`Nick KDA ${PICK_LANES[index]} — Jogo ${game}`} maxLength={80} value={row.nick} onChange={(e) => update(index, "nick", e.target.value)} className="min-w-0 rounded-lg border border-border bg-card p-2 text-foreground" /></label>
      {([['kills', 'Abates'], ['deaths', 'Mortes'], ['assists', 'Assistências']] as const).map(([key, label]) => <label key={key} className="grid min-w-0 gap-1 text-xs text-muted-foreground">{label}<input aria-label={`${label} ${PICK_LANES[index]} — Jogo ${game}`} type="number" min={0} max={999} step={1} value={row[key] ?? ""} onChange={(e) => update(index, key, e.target.value)} className="min-w-0 w-full rounded-lg border border-border bg-card p-2 text-foreground" /></label>)}
    </div>)}</div>
  </section>;
}