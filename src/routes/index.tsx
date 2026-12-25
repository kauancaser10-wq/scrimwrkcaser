import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  STORAGE_KEY,
  DANGER_LOSSES,
  champStats,
  champStatus,
  nemesisAlerts,
  normalizeScrims,
  parseList,
  pct,
  summarize,
  type Result,
  type Scrim,
  type Side,
} from "@/lib/scrims";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "register", label: "+ Registrar Scrim" },
  { id: "champs", label: "Campeões & Aparição" },
  { id: "problems", label: "Problemas no Contra" },
  { id: "history", label: "Histórico" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const TITLE = "Scrim Database — LoL / Wild Rift";
const DESCRIPTION =
  "Registre scrims de LoL e Wild Rift e veja picks, bans, aparição, taxa de ban e os campeões que mais causam derrotas.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { tab?: TabId } => {
    const tab = TABS.find((t) => t.id === search["tab"])?.id;
    return tab && tab !== "register" ? { tab } : {};
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const todayLocal = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const emptyForm = {
  opponent: "",
  side: "Azul" as Side,
  result: "Vitória" as Result,
  ourPicks: "",
  enemyPicks: "",
  ourBans: "",
  enemyBans: "",
  notes: "",
};

const fieldCls =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-[0.92rem] text-foreground placeholder:text-muted-foreground/60 focus:outline-hidden focus:ring-1 focus:ring-ring";
const labelCls = "flex flex-col gap-1.5 text-[0.84rem] text-muted-foreground";
const gridCls = "mb-3 grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3";
const secondaryBtn =
  "cursor-pointer rounded-lg border border-border bg-card px-3.5 py-2 text-[0.86rem] font-semibold text-foreground transition-colors hover:bg-card-hover";
const thCls =
  "border-b border-border p-[11px] text-left text-[0.76rem] font-bold uppercase text-muted-foreground";
const tdCls = "border-b border-border p-[11px] text-left text-[0.88rem] group-hover:bg-card-hover";

const badgeTones = {
  win: "bg-win/15 text-win",
  loss: "bg-loss/15 text-loss",
  blue: "bg-side-blue/15 text-side-blue",
  red: "bg-side-red/15 text-side-red",
  warn: "bg-warn/20 text-warn",
};

function Badge({ tone, children }: { tone: keyof typeof badgeTones; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-block rounded-md px-[7px] py-0.5 text-xs font-bold whitespace-nowrap",
        badgeTones[tone],
      )}
    >
      {children}
    </span>
  );
}

function StatCard({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3.5">
      <div className="text-[0.78rem] uppercase text-muted-foreground">{label}</div>
      <div className={cn("mt-1 text-[1.7rem] font-bold leading-tight", tone)}>{value}</div>
    </div>
  );
}

function Index() {
  const { tab = "register" } = Route.useSearch();
  const navigate = Route.useNavigate();

  const [scrims, setScrims] = useState<Scrim[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [date, setDate] = useState("");
  const [query, setQuery] = useState("");
  const [toDelete, setToDelete] = useState<Scrim | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Saved scrims live in this browser; read them after the page is interactive.
  useEffect(() => {
    try {
      const stored = normalizeScrims(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"));
      if (stored) setScrims(stored);
    } catch {
      toast.error("Não foi possível ler as scrims salvas neste navegador.");
    }
    setDate(todayLocal());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scrims));
    } catch {
      toast.error("Não foi possível salvar. O armazenamento do navegador está cheio ou bloqueado.");
    }
  }, [scrims, loaded]);

  const summary = useMemo(() => summarize(scrims), [scrims]);
  const stats = useMemo(() => champStats(scrims), [scrims]);
  const alerts = useMemo(() => nemesisAlerts(stats), [stats]);
  const total = summary.total;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stats
      .filter((c) => c.name.toLowerCase().includes(q))
      .sort((a, b) => b.gamesAppeared - a.gamesAppeared);
  }, [stats, query]);

  const problems = useMemo(
    () => stats.filter((c) => c.enemyGames > 0).sort((a, b) => b.enemyLosses - a.enemyLosses),
    [stats],
  );

  const set = <K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  function addScrim(e: FormEvent) {
    e.preventDefault();
    const ourPicks = parseList(form.ourPicks);
    if (!ourPicks.length) {
      toast.error("Informe pelo menos um pick nosso.");
      return;
    }
    setScrims((prev) => [
      {
        id: Date.now(),
        date,
        opponent: form.opponent.trim(),
        side: form.side,
        result: form.result,
        ourPicks,
        enemyPicks: parseList(form.enemyPicks),
        ourBans: parseList(form.ourBans),
        enemyBans: parseList(form.enemyBans),
        notes: form.notes.trim(),
      },
      ...prev,
    ]);
    setForm(emptyForm);
    setDate(todayLocal());
    toast.success("Scrim salva!");
  }

  function exportData() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(scrims, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "scrims_backup.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importData(ev: ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    ev.target.value = "";
    if (!file) return;
    try {
      const data = normalizeScrims(JSON.parse(await file.text()));
      if (!data) throw new Error("not a list");
      setScrims(data);
      toast.success(`Backup importado! ${data.length} scrim(s).`);
    } catch {
      toast.error("JSON inválido.");
    }
  }

  return (
    <div className="min-h-screen p-4">
      <div className="mx-auto max-w-[1160px]">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold">
              <span className="text-side-blue">SCRIM</span> DATABASE
            </h1>
            <small className="text-[0.8rem] text-muted-foreground">
              Picks, Bans, Aparição, Taxa de Ban e Contra-Problemas
            </small>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondaryBtn} onClick={exportData}>
              Exportar JSON
            </button>
            <button type="button" className={secondaryBtn} onClick={() => fileRef.current?.click()}>
              Importar JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              aria-label="Arquivo de backup"
              onChange={importData}
            />
          </div>
        </header>

        {alerts.length > 0 && (
          <div
            role="alert"
            className="mb-4.5 rounded-[10px] border border-warn/45 bg-warn/10 px-4 py-3 text-[0.9rem] text-warn-foreground"
          >
            ⚠️ <strong>Alerta de Contra:</strong>{" "}
            {alerts.map((a) => `${a.name} (${a.enemyLosses} derrotas contra)`).join(" • ")}
          </div>
        )}

        <div className="mb-5 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
          <StatCard label="Scrims" value={String(total)} />
          <StatCard label="Win Rate Geral" value={`${summary.winRate}%`} tone="text-win" />
          <StatCard label="WR Azul" value={`${summary.blueWinRate}%`} tone="text-side-blue" />
          <StatCard label="WR Vermelho" value={`${summary.redWinRate}%`} tone="text-side-red" />
        </div>

        <div role="tablist" className="mb-4 flex flex-wrap gap-2 border-b border-border pb-2.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() =>
                navigate({
                  to: ".",
                  search: t.id === "register" ? {} : { tab: t.id },
                  replace: true,
                })
              }
              className={cn(
                "cursor-pointer rounded-lg border px-3.5 py-2 text-[0.86rem] font-semibold transition-colors",
                tab === t.id
                  ? "border-border bg-card text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <section role="tabpanel" className="rounded-xl border border-border bg-card p-4.5">
          {tab === "register" && (
            <form onSubmit={addScrim}>
              <div className={gridCls}>
                <label className={labelCls}>
                  Data
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={cn(fieldCls, "[color-scheme:dark]")}
                  />
                </label>
                <label className={labelCls}>
                  Adversário
                  <input
                    type="text"
                    required
                    placeholder="Ex: Team Alpha"
                    value={form.opponent}
                    onChange={(e) => set("opponent", e.target.value)}
                    className={fieldCls}
                  />
                </label>
                <div className={labelCls}>
                  <span id="side-label">Lado</span>
                  <Select value={form.side} onValueChange={(v) => set("side", v as Side)}>
                    <SelectTrigger
                      aria-labelledby="side-label"
                      className={cn(fieldCls, "h-auto shadow-none")}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Azul">Azul</SelectItem>
                      <SelectItem value="Vermelho">Vermelho</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className={labelCls}>
                  <span id="result-label">Resultado</span>
                  <Select value={form.result} onValueChange={(v) => set("result", v as Result)}>
                    <SelectTrigger
                      aria-labelledby="result-label"
                      className={cn(fieldCls, "h-auto shadow-none")}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Vitória">Vitória</SelectItem>
                      <SelectItem value="Derrota">Derrota</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <p className="mb-3 text-[0.78rem] text-muted-foreground">
                Separe por vírgula. Ex: <strong>Gwen, Hecarim, Aatrox, Smolder, Lulu</strong>
              </p>

              <div className={gridCls}>
                <label className={labelCls}>
                  Nossos Picks
                  <input
                    type="text"
                    required
                    value={form.ourPicks}
                    onChange={(e) => set("ourPicks", e.target.value)}
                    className={fieldCls}
                  />
                </label>
                <label className={labelCls}>
                  Picks Adversários
                  <input
                    type="text"
                    value={form.enemyPicks}
                    onChange={(e) => set("enemyPicks", e.target.value)}
                    className={fieldCls}
                  />
                </label>
              </div>
              <div className={gridCls}>
                <label className={labelCls}>
                  Nossos Bans
                  <input
                    type="text"
                    value={form.ourBans}
                    onChange={(e) => set("ourBans", e.target.value)}
                    className={fieldCls}
                  />
                </label>
                <label className={labelCls}>
                  Bans Adversários
                  <input
                    type="text"
                    value={form.enemyBans}
                    onChange={(e) => set("enemyBans", e.target.value)}
                    className={fieldCls}
                  />
                </label>
              </div>
              <label className={cn(labelCls, "mb-3.5")}>
                Observações
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  className={fieldCls}
                />
              </label>
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-primary px-3.5 py-2.5 text-[0.86rem] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Salvar Scrim
              </button>
            </form>
          )}

          {tab === "champs" && (
            <>
              <input
                type="text"
                placeholder="Buscar campeão..."
                aria-label="Buscar campeão"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className={cn(fieldCls, "mb-3 max-w-[320px]")}
              />
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse">
                  <thead>
                    <tr>
                      {[
                        "Campeão",
                        "Nossos Picks",
                        "WR Nosso",
                        "Aparição (P+B %)",
                        "Taxa de Ban %",
                        "Derrotas Contra",
                        "Status",
                      ].map((h) => (
                        <th key={h} className={thCls}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length ? (
                      filtered.map((c) => {
                        const status = champStatus(c, total);
                        return (
                          <tr key={c.name} className="group">
                            <td className={tdCls}>
                              <strong>{c.name}</strong>
                            </td>
                            <td className={tdCls}>{c.ourPicks}</td>
                            <td className={tdCls}>
                              {c.ourPicks ? `${pct(c.ourWins, c.ourPicks)}%` : "-"}
                            </td>
                            <td className={tdCls}>{pct(c.gamesAppeared, total)}%</td>
                            <td className={tdCls}>{pct(c.gamesBanned, total)}%</td>
                            <td className={cn(tdCls, status === "danger" && "text-warn")}>
                              {c.enemyLosses}
                            </td>
                            <td className={tdCls}>
                              {status === "danger" ? (
                                <Badge tone="warn">PERIGO ({c.enemyLosses}D)</Badge>
                              ) : status === "priority-ban" ? (
                                <Badge tone="red">BAN PRIORITÁRIO</Badge>
                              ) : (
                                <Badge tone="blue">NORMAL</Badge>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={7} className="px-3 py-7 text-center text-muted-foreground">
                          {stats.length ? "Nenhum campeão encontrado." : "Sem dados ainda."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === "problems" && (
            <>
              <p className="mb-3 text-[0.78rem] text-muted-foreground">
                Campeões inimigos que mais causaram derrotas (destaque automático a partir de{" "}
                <strong>{DANGER_LOSSES} derrotas</strong>).
              </p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse">
                  <thead>
                    <tr>
                      {[
                        "Campeão Inimigo",
                        "Jogos Contra",
                        "Derrotas Contra",
                        "Win Rate Contra",
                        "Prioridade",
                      ].map((h) => (
                        <th key={h} className={thCls}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {problems.length ? (
                      problems.map((c) => (
                        <tr key={c.name} className="group">
                          <td className={tdCls}>
                            <strong>{c.name}</strong>
                          </td>
                          <td className={tdCls}>{c.enemyGames}</td>
                          <td className={cn(tdCls, "text-side-red")}>
                            <strong>{c.enemyLosses}</strong>
                          </td>
                          <td className={tdCls}>
                            {pct(c.enemyGames - c.enemyLosses, c.enemyGames)}%
                          </td>
                          <td className={tdCls}>
                            {c.enemyLosses >= DANGER_LOSSES ? (
                              <Badge tone="warn">ALTA — CONSIDERAR BAN</Badge>
                            ) : (
                              <Badge tone="blue">MONITORAR</Badge>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-3 py-7 text-center text-muted-foreground">
                          Nenhum campeão inimigo registrado ainda.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === "history" &&
            (scrims.length ? (
              scrims.map((s) => (
                <article
                  key={s.id}
                  className="mb-3 rounded-[10px] border border-border bg-background p-3.5 last:mb-0"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
                      <strong className="break-words">vs {s.opponent}</strong>
                      <span className="text-[0.84rem] text-muted-foreground">{s.date}</span>
                      <Badge tone={s.side === "Azul" ? "blue" : "red"}>{s.side}</Badge>
                      <Badge tone={s.result === "Vitória" ? "win" : "loss"}>{s.result}</Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => setToDelete(s)}
                      className="shrink-0 cursor-pointer rounded-lg border border-side-red/35 bg-side-red/15 px-2.5 py-1 text-[0.8rem] font-semibold text-side-red transition-colors hover:bg-side-red/25"
                    >
                      Excluir
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 text-[0.86rem] sm:grid-cols-2">
                    <DraftBox
                      rows={[
                        ["Nossos Picks", s.ourPicks],
                        ["Nossos Bans", s.ourBans],
                      ]}
                    />
                    <DraftBox
                      rows={[
                        ["Picks Inimigos", s.enemyPicks],
                        ["Bans Inimigos", s.enemyBans],
                      ]}
                    />
                  </div>
                  {s.notes && (
                    <p className="mt-2 text-[0.84rem] break-words text-muted-foreground">
                      Obs: {s.notes}
                    </p>
                  )}
                </article>
              ))
            ) : (
              <div className="px-3 py-7 text-center text-muted-foreground">
                Nenhuma scrim registrada.
              </div>
            ))}
        </section>
      </div>

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir esta scrim?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete ? `vs ${toDelete.opponent} — ${toDelete.date}. ` : ""}Esta ação não pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const id = toDelete?.id;
                setScrims((prev) => prev.filter((x) => x.id !== id));
                setToDelete(null);
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function DraftBox({ rows }: { rows: [string, string[]][] }) {
  return (
    <div className="rounded-lg border border-border bg-card p-2.5">
      {rows.map(([label, list], i) => (
        <div key={label} className={i > 0 ? "mt-1.5" : undefined}>
          <strong className="mb-[3px] block text-[0.76rem] uppercase text-muted-foreground">
            {label}
          </strong>
          <span className="break-words">{list.join(", ") || "-"}</span>
        </div>
      ))}
    </div>
  );
}
