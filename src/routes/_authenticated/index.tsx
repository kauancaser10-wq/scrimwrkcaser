import { useServerFn } from "@tanstack/react-start";
import { readPlayerNicks, readScrimDraft } from "@/lib/player-nicks.functions";
import { PlayerKda } from "@/components/player-kda";
import { emptyPlayerStats, normalizePlayerStats, hasDuplicatePlayers } from "@/lib/player-stats";
import { canApplyPhotoReading, mergeReadPicks } from "@/lib/scrim-photo";
import { parseNicks, canSaveNicks } from "@/lib/player-nicks";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { DraftPicks } from "@/components/draft-picks";
import { TeamMenu } from "@/components/team-menu";
import { TeamChannels } from "@/components/team-channels";
import { SiteColorSettings } from "@/components/site-color-settings";
import { ChampionLabel } from "@/components/champion-portrait";
import { TeamMetaPanel, MatchupSettings } from "@/components/team-meta";
import { ModeratorInvite } from "@/components/moderator-invite";
import { MemberApprovals, TeamPeople } from "@/components/member-approvals";
import { AccountSettings } from "@/components/account-settings";
import { profileQuery } from "@/lib/profile-cloud";
import { readPlayerProfile } from "@/lib/player-profile";
import { TeamPlayerRankings, playerRankingsQuery } from "@/components/team-player-rankings";
import { metaQuery, matchupsQuery } from "@/lib/team-meta-cloud";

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
  FORMATS,
  TEAM_NAME,
  groupSeries,
  champStats,
  champStatus,
  nemesisAlerts,
  normalizeScrims,
  parseList,
  parsePickSlots,
  PICK_LANES,
  pct,
  summarize,
  type Format,
  type Result,
  type Scrim,
  type Side,
} from "@/lib/scrims";
import {
  BANS_SINCE_DEFAULT,
  MAX_IMAGE_BYTES,
  bansSinceQuery,
  deleteScrims,
  insertScrims,
  removeScrimImages,
  replaceScrims,
  saveBansSince,
  scrimImagesQuery,
  scrimsQuery,
  uploadScrimImage,
} from "@/lib/scrims-cloud";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { readSelectedTeam } from "@/lib/team-lobby";
import { DEMO_AUTH_KEY } from "@/lib/demo-auth";
import { DemoModeratorPreview } from "@/components/demo-moderator-preview";

const TABS = [
  { id: "register", label: "+ Registrar Scrim" },
  { id: "champs", label: "Campeões & Aparição" },
  { id: "problems", label: "Problemas no Contra" },
  { id: "history", label: "Histórico" },
  { id: "meta", label: "Meta & Tier List" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const TITLE = "Scrims — LoL / Wild Rift";
const DESCRIPTION =
  "Registre scrims de LoL e Wild Rift e veja picks, bans, aparição, taxa de ban e os campeões que mais causam derrotas.";

export const Route = createFileRoute("/_authenticated/")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { tab?: TabId; metaQuery?: string; metaLane?: string; q?: string } => {
    const tab = TABS.find((t) => t.id === search["tab"])?.id;
    return {
      ...(typeof search["q"] === "string" && search["q"] ? { q: search["q"] } : {}),
      ...(tab && tab !== "register" ? { tab } : {}),
      ...(typeof search["metaQuery"] === "string" && search["metaQuery"]
        ? { metaQuery: search["metaQuery"] }
        : {}),
      ...(typeof search["metaLane"] === "string" && search["metaLane"]
        ? { metaLane: search["metaLane"] }
        : {}),
    };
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
  loader: async ({ context }) => {
    if (
      import.meta.env.DEV &&
      typeof window !== "undefined" &&
      window.localStorage.getItem(DEMO_AUTH_KEY) === "true"
    ) {
      return;
    }
    await Promise.all([
      context.queryClient.ensureQueryData(scrimsQuery),
      context.queryClient.ensureQueryData(metaQuery),
      context.queryClient.ensureQueryData(matchupsQuery),
    ]);
  },
  pendingComponent: () => (
    <div className="p-8 text-center text-muted-foreground">Carregando suas scrims…</div>
  ),
  errorComponent: LoadError,
  notFoundComponent: () => (
    <div className="p-8 text-center text-muted-foreground">Página não encontrada.</div>
  ),
  component: IndexEntry,
});

function IndexEntry() {
  if (
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    window.localStorage.getItem(DEMO_AUTH_KEY) === "true"
  ) {
    return <DemoModeratorPreview />;
  }
  return <Index />;
}

function LoadError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="p-8 text-center">
      <p className="text-muted-foreground">Não foi possível carregar suas scrims.</p>
      <button
        type="button"
        className={cn(secondaryBtn, "mt-4")}
        onClick={() => {
          router.invalidate();
          reset();
        }}
      >
        Tentar de novo
      </button>
    </div>
  );
}

const todayLocal = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const emptyGame = {
  side: "Azul" as Side,
  result: "Vitória" as Result,
  ourPicks: PICK_LANES.map(() => ""),
  enemyPicks: PICK_LANES.map(() => ""),
  ourBans: "",
  enemyBans: "",
  notes: "",
  file: null as File | null,
  nicks: "",
  playerStats: emptyPlayerStats(),
  reviewed: true,
  revision: 0,
  warnings: [] as string[],
};
type GameForm = typeof emptyGame;

const FORMAT_LABELS: Record<Format, string> = {
  Scrim: "Scrim",
  MD3: "MD3 (melhor de 3)",
  Camp: "Camp",
};
const DEFAULT_GAMES: Record<Format, number> = { Scrim: 1, MD3: 3, Camp: 3 };
const MAX_GAMES = 5;

const brDate = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}/${m}/${y}` : iso;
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
  const { tab: requestedTab, q: query = "" } = Route.useSearch();
  const navigate = Route.useNavigate();

  const { user, isModerator } = Route.useRouteContext();
  const selectedTeam = readSelectedTeam(user.id);
  const [playerPool, setPlayerPool] = useState(() => readPlayerProfile(user.id).championPool);
  const tab = isModerator
    ? (requestedTab ?? "register")
    : requestedTab && requestedTab !== "register"
      ? requestedTab
      : "history";
  const queryClient = useQueryClient();
  const { data: scrims } = useSuspenseQuery(scrimsQuery);
  const [opponent, setOpponent] = useState("");
  const [format, setFormat] = useState<Format>("Scrim");
  const [games, setGames] = useState<GameForm[]>([emptyGame]);
  // Bumped after a save so file pickers start empty again.
  const [formKey, setFormKey] = useState(0);
  const readNicks = useServerFn(readPlayerNicks);
  const readDraft = useServerFn(readScrimDraft);
  const [readingGame, setReadingGame] = useState<number | null>(null);
  const [date, setDate] = useState(todayLocal);
  const setQuery = (q: string) => {
    void navigate({
      to: ".",
      replace: true,
      search: (previous) => {
        const { q: _old, ...rest } = previous;
        return { ...rest, ...(q ? { q } : {}) };
      },
    });
  };
  const { data: accountNick } = useQuery(profileQuery(user.id));
  const [toDelete, setToDelete] = useState<Scrim | null>(null);
  // Scrims registered on this device before accounts existed, waiting to be sent to the account.
  const [localScrims, setLocalScrims] = useState<Scrim[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const stored = normalizeScrims(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"));
      if (stored?.length) setLocalScrims(stored);
    } catch {
      // Unreadable leftovers are ignored; the account data is the source of truth.
    }
  }, []);

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: scrimsQuery.queryKey }),
      queryClient.invalidateQueries({ queryKey: metaQuery.queryKey }),
      queryClient.invalidateQueries({ queryKey: playerRankingsQuery.queryKey }),
    ]);
  };
  const saveFailed = () =>
    toast.error("Não foi possível salvar. Verifique a conexão e tente de novo.");

  const addMutation = useMutation({
    mutationFn: async (list: { scrim: Omit<Scrim, "id">; file: File | null }[]) => {
      const uploaded: string[] = [];
      try {
        const ready: Omit<Scrim, "id">[] = [];
        for (const { scrim, file } of list) {
          const image = file ? await uploadScrimImage(user.id, file) : null;
          if (image) uploaded.push(image);
          ready.push({ ...scrim, image });
        }
        await insertScrims(ready);
      } catch (err) {
        await removeScrimImages(uploaded).catch(() => undefined);
        throw err;
      }
    },
    onSuccess: async (_d, list) => {
      await refresh();
      setOpponent("");
      setGames(Array.from({ length: games.length }, () => emptyGame));
      setFormKey((k) => k + 1);
      setDate(todayLocal());
      toast.success(list.length > 1 ? `Bloco salvo! ${list.length} jogos.` : "Scrim salva!");
    },
    onError: saveFailed,
  });

  const deleteMutation = useMutation({
    mutationFn: async (s: Scrim) => {
      await deleteScrims([String(s.id)]);
      if (s.image) await removeScrimImages([s.image]).catch(() => undefined);
    },
    onSuccess: refresh,
    onError: () => toast.error("Não foi possível excluir. Tente de novo."),
  });

  const importMutation = useMutation({
    mutationFn: async (list: Scrim[]) => {
      await replaceScrims(
        list,
        scrims.map((s) => String(s.id)),
      );
      // Images of the replaced scrims that the backup no longer points to.
      const kept = new Set(list.map((s) => s.image));
      const unused = scrims.flatMap((s) => (s.image && !kept.has(s.image) ? [s.image] : []));
      await removeScrimImages(unused).catch(() => undefined);
    },
    onSuccess: async (_d, list) => {
      await refresh();
      toast.success(`Backup importado! ${list.length} scrim(s).`);
    },
    onError: async () => {
      await refresh();
      toast.error("Não foi possível importar o backup. Tente de novo.");
    },
  });

  const uploadLocalMutation = useMutation({
    mutationFn: () => insertScrims(localScrims),
    onSuccess: async () => {
      localStorage.removeItem(STORAGE_KEY);
      const n = localScrims.length;
      setLocalScrims([]);
      await refresh();
      toast.success(`${n} scrim(s) enviadas para a sua conta.`);
    },
    onError: saveFailed,
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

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
    () =>
      stats
        .filter(
          (c) => c.enemyGames > 0 && c.name.toLowerCase().includes(query.trim().toLowerCase()),
        )
        .sort((a, b) => b.enemyLosses - a.enemyLosses),
    [stats, query],
  );

  const blocks = useMemo(
    () =>
      groupSeries(
        scrims.filter((s) =>
          [
            s.opponent,
            s.date,
            s.notes,
            ...s.ourPicks,
            ...s.enemyPicks,
            ...s.ourBans,
            ...s.enemyBans,
            ...(s.playerNicks ?? []),
          ]
            .join(" ")
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
        ),
      ),
    [scrims, query],
  );
  const { data: bansSince = BANS_SINCE_DEFAULT } = useQuery(bansSinceQuery);
  const bansSinceMutation = useMutation({
    mutationFn: saveBansSince,
    onMutate: (next) => queryClient.setQueryData(bansSinceQuery.queryKey, next),
    onError: () => {
      queryClient.invalidateQueries({ queryKey: bansSinceQuery.queryKey });
      toast.error("Não foi possível salvar o dia dos bans.");
    },
  });
  const imagePaths = useMemo(
    () => scrims.flatMap((s) => (s.image ? [s.image] : [])).sort(),
    [scrims],
  );
  const { data: imageUrls } = useQuery({
    ...scrimImagesQuery(imagePaths),
    enabled: tab === "history" && imagePaths.length > 0,
  });

  const setGame = <K extends keyof GameForm>(index: number, key: K, value: GameForm[K]) =>
    setGames((list) =>
      list.map((g, i) => {
        if (i !== index) return g;
        if (key === "reviewed") return { ...g, [key]: value };
        return {
          ...g,
          [key]: value,
          ...(key === "playerStats"
            ? {
                nicks: normalizePlayerStats(value)
                  .map((row) => row.nick)
                  .join(", "),
              }
            : {}),
          revision: g.revision + 1,
          ...(g.file ? { reviewed: false } : {}),
          ...(key === "side" && g.file
            ? {
                nicks: "",
                playerStats: emptyPlayerStats(),
                warnings: [
                  "O lado mudou. Leia a foto novamente ou confira todos os campos antes de confirmar.",
                ],
              }
            : {}),
        };
      }),
    );

  const setGameCount = (n: number) =>
    setGames((list) => Array.from({ length: n }, (_, i) => list[i] ?? emptyGame));

  function changeFormat(next: Format) {
    setFormat(next);
    setGameCount(DEFAULT_GAMES[next]);
  }

  function pickFile(index: number, file: File | null, input: HTMLInputElement) {
    if (file && !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      toast.error("Use uma imagem PNG, JPG ou WebP para ler o draft.");
      input.value = "";
      return;
    }
    if (file && file.size > MAX_IMAGE_BYTES) {
      toast.error("Imagem muito grande. O limite é 10 MB.");
      input.value = "";
      return;
    }
    setGames((list) =>
      list.map((g, i) =>
        i === index
          ? {
              ...g,
              file,
              nicks: "",
              playerStats: emptyPlayerStats(),
              reviewed: !file,
              revision: g.revision + 1,
              warnings: [],
            }
          : g,
      ),
    );
  }

  async function readImage(index: number, file: File, mode: "draft" | "nicks") {
    if (readingGame !== null) return;
    const source = games[index];
    if (!source) return;
    setReadingGame(index);
    try {
      const image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === "string" ? resolve(reader.result) : reject();
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const result =
        mode === "draft"
          ? await readDraft({ data: { image, side: source.side } })
          : await readNicks({ data: { image, side: source.side } });
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setGames((list) =>
        list.map((g, i) =>
          i === index && g.file === file && canApplyPhotoReading(source, g)
            ? "draft" in result && result.draft
              ? {
                  ...g,
                  ourPicks: mergeReadPicks(g.ourPicks, result.draft.ourPicks),
                  enemyPicks: mergeReadPicks(g.enemyPicks, result.draft.enemyPicks),
                  playerStats: emptyPlayerStats().map(
                    (row, index) => result.draft?.playerStats[index] ?? row,
                  ),
                  ourBans: result.draft.ourBans.join(", "),
                  enemyBans: result.draft.enemyBans.join(", "),
                  nicks: result.draft.nicks.join(", "),
                  warnings: result.draft.warnings,
                  reviewed: false,
                  revision: g.revision + 1,
                }
              : "nicks" in result
                ? {
                    ...g,
                    nicks: result.nicks.join(", "),
                    playerStats: emptyPlayerStats().map((row, index) => ({
                      ...row,
                      nick: result.nicks[index] ?? "",
                    })),
                    warnings: result.warnings,
                    reviewed: false,
                    revision: g.revision + 1,
                  }
                : g
            : g,
        ),
      );
      toast.info(
        "Leitura concluída. Confira e confirme o draft e os nicks antes de salvar. Se você mudou os campos durante a leitura, eles foram preservados.",
      );
    } catch {
      toast.error("Não foi possível ler a imagem. Você pode preencher o draft e os nicks à mão.");
    } finally {
      setReadingGame(null);
    }
  }

  function addScrim(e: FormEvent) {
    e.preventDefault();
    const seriesId = games.length > 1 ? crypto.randomUUID() : null;
    const list: { scrim: Omit<Scrim, "id">; file: File | null }[] = [];
    for (const [i, g] of games.entries()) {
      if (hasDuplicatePlayers(g.playerStats)) {
        toast.error(`Confira os nicks do Jogo ${i + 1}: o mesmo jogador aparece mais de uma vez.`);
        return;
      }
      if (!canSaveNicks(readingGame !== null, g.reviewed)) {
        toast.error(
          `Confira e confirme o draft e os nicks da FPP do Jogo ${i + 1} antes de salvar.`,
        );
        return;
      }
      const ourPicks = parsePickSlots(g.ourPicks);
      if (!ourPicks.length) {
        toast.error(
          games.length > 1
            ? `Informe pelo menos um pick nosso no Jogo ${i + 1}.`
            : "Informe pelo menos um pick nosso.",
        );
        return;
      }
      list.push({
        file: g.file,
        scrim: {
          date,
          opponent: opponent.trim(),
          side: g.side,
          result: g.result,
          ourPicks,
          enemyPicks: parsePickSlots(g.enemyPicks),
          ourBans: parseList(g.ourBans),
          enemyBans: parseList(g.enemyBans),
          notes: g.notes.trim(),
          format,
          seriesId,
          game: i + 1,
          image: null,
          playerNicks: parseNicks(g.nicks),
          playerStats: normalizePlayerStats(g.playerStats),
        },
      });
    }
    addMutation.mutate(list);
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
    let data: Scrim[] | null = null;
    try {
      data = normalizeScrims(JSON.parse(await file.text()));
    } catch {
      data = null;
    }
    if (!data) {
      toast.error("JSON inválido.");
      return;
    }
    importMutation.mutate(data);
  }

  return (
    <div className="min-h-screen p-4">
      <div className="mx-auto max-w-[1160px]">
        <header className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border pb-3.5">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold">
              <span className="text-side-blue">SCRIMS</span>
            </h1>
            <p className="text-[0.8rem] font-bold tracking-wide text-warn">{selectedTeam.name}</p>
            <small className="text-[0.8rem] text-muted-foreground">
              Picks, Bans, Aparição, Taxa de Ban e Contra-Problemas
            </small>
          </div>
          <TeamMenu
            email={accountNick ?? "Conta conectada"}
            teamName={selectedTeam.name}
            teamTag={selectedTeam.tag}
            playerPool={playerPool}
            role={
              selectedTeam.role === "Capitão / Moderador"
                ? selectedTeam.role
                : isModerator
                  ? "Moderador"
                  : "Membro — somente leitura"
            }
            items={[
              { id: "lobby", label: "Times & Canais", active: false },
              ...TABS.filter((t) => isModerator || t.id !== "register").map((t) => ({
                ...t,
                active: tab === t.id,
              })),
            ]}
            onNavigate={(id) => {
              if (id === "lobby") {
                void navigate({ to: "/lobby", replace: false });
                return;
              }
              const selected = TABS.find((t) => t.id === id);
              if (selected)
                navigate({
                  to: ".",
                  search: selected.id === "register" ? {} : { tab: selected.id },
                });
            }}
            onSignOut={signOut}
            accountAction={
              <AccountSettings
                userId={user.id}
                email={user.email}
                teamName={selectedTeam.name}
                teamTag={selectedTeam.tag}
                onChangeTeam={() => void navigate({ to: "/lobby" })}
                onPlayerPoolSaved={setPlayerPool}
              />
            }
          >
            <details className="overflow-hidden rounded-lg border border-border bg-background">
              <summary className="cursor-pointer px-3 py-3 text-sm font-semibold hover:bg-card-hover">
                Canais do projeto
              </summary>
              <div className="border-t border-border p-3">
                <TeamChannels nick={accountNick ?? "Jogador"} compact />
              </div>
            </details>

            <details className="overflow-hidden rounded-lg border border-border bg-background">
              <summary className="cursor-pointer px-3 py-3 text-sm font-semibold hover:bg-card-hover">
                Aparência e cores
              </summary>
              <div className="border-t border-border p-3">
                <SiteColorSettings />
              </div>
            </details>

            <details className="overflow-hidden rounded-lg border border-border bg-background">
              <summary className="cursor-pointer px-3 py-3 text-sm font-semibold hover:bg-card-hover">
                Estatísticas e jogadores
              </summary>
              <div className="grid gap-3 border-t border-border p-3">
                <TeamPlayerRankings />
              </div>
            </details>

            {isModerator ? (
              <>
                <details className="overflow-hidden rounded-lg border border-border bg-background">
                  <summary className="cursor-pointer px-3 py-3 text-sm font-semibold hover:bg-card-hover">
                    Configurações do time
                  </summary>
                  <div className="grid gap-3 border-t border-border p-3">
                    <p className="text-xs text-muted-foreground">
                      Picks por posição · Bans opcionais
                    </p>
                    <label className={labelCls}>
                      Início do registro de bans
                      <input
                        type="date"
                        value={bansSince}
                        onChange={(e) => e.target.value && bansSinceMutation.mutate(e.target.value)}
                        className={fieldCls}
                      />
                    </label>
                    <MatchupSettings />
                  </div>
                </details>

                <details className="overflow-hidden rounded-lg border border-border bg-background">
                  <summary className="cursor-pointer px-3 py-3 text-sm font-semibold hover:bg-card-hover">
                    Moderação e membros
                  </summary>
                  <div className="grid gap-3 border-t border-border p-3">
                    <MemberApprovals />
                    <TeamPeople />
                    <ModeratorInvite isModerator />
                  </div>
                </details>

                <details className="overflow-hidden rounded-lg border border-border bg-background">
                  <summary className="cursor-pointer px-3 py-3 text-sm font-semibold hover:bg-card-hover">
                    Backup das scrims
                  </summary>
                  <div className="grid gap-2 border-t border-border p-3">
                    <button type="button" className={secondaryBtn} onClick={exportData}>
                      Exportar JSON
                    </button>
                    <button
                      type="button"
                      className={secondaryBtn}
                      onClick={() => fileRef.current?.click()}
                    >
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
                </details>
              </>
            ) : (
              <div className="rounded-lg border border-border bg-background p-3 text-xs text-muted-foreground">
                Sua conta pode consultar as scrims. Alterações são feitas pelo moderador.
              </div>
            )}
          </TeamMenu>
        </header>

        {isModerator && localScrims.length > 0 && (
          <div className="mb-4.5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-border bg-card px-4 py-3 text-[0.9rem]">
            <span>
              Há <strong>{localScrims.length} scrim(s)</strong> salvas só neste aparelho. Quer
              enviá-las para a sua conta?
            </span>
            <button
              type="button"
              disabled={uploadLocalMutation.isPending}
              onClick={() => uploadLocalMutation.mutate()}
              className="cursor-pointer rounded-lg bg-primary px-3.5 py-2 text-[0.86rem] font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              {uploadLocalMutation.isPending ? "Enviando…" : "Enviar para a conta"}
            </button>
          </div>
        )}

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
          {TABS.filter((t) => isModerator || t.id !== "register").map((t) => (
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
          {tab === "meta" && <TeamMetaPanel />}
          {tab === "register" && (
            <form onSubmit={addScrim} key={formKey}>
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
                    value={opponent}
                    onChange={(e) => setOpponent(e.target.value)}
                    className={fieldCls}
                  />
                </label>
                <div className={labelCls}>
                  <span id="format-label">Tipo</span>
                  <Select value={format} onValueChange={(v) => changeFormat(v as Format)}>
                    <SelectTrigger
                      aria-labelledby="format-label"
                      className={cn(fieldCls, "h-auto shadow-none")}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FORMATS.map((f) => (
                        <SelectItem key={f} value={f}>
                          {FORMAT_LABELS[f]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className={labelCls}>
                  <span id="count-label">Jogos no bloco</span>
                  <Select
                    value={String(games.length)}
                    onValueChange={(v) => setGameCount(Number(v))}
                  >
                    <SelectTrigger
                      aria-labelledby="count-label"
                      className={cn(fieldCls, "h-auto shadow-none")}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: MAX_GAMES }, (_, i) => i + 1).map((n) => (
                        <SelectItem key={n} value={String(n)}>
                          {n === 1 ? "1 jogo" : `${n} jogos`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <p className="mb-3 text-[0.78rem] text-muted-foreground">
                Picks: um campeão por posição, sem vírgulas. Bans continuam opcionais e separados
                por vírgula (ex.: Gwen, Hecarim, Lulu).
              </p>

              {games.map((g, i) => (
                <fieldset
                  key={i}
                  className={cn(
                    "mb-3.5 min-w-0",
                    games.length > 1 &&
                      "rounded-[10px] border border-border bg-background/60 p-3.5",
                  )}
                >
                  {games.length > 1 && (
                    <legend className="px-1.5 text-[0.8rem] font-bold uppercase text-side-blue">
                      Jogo {i + 1}
                    </legend>
                  )}
                  <div className={gridCls}>
                    <div className={labelCls}>
                      <span id={`side-label-${i}`}>Lado</span>
                      <Select value={g.side} onValueChange={(v) => setGame(i, "side", v as Side)}>
                        <SelectTrigger
                          aria-labelledby={`side-label-${i}`}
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
                      <span id={`result-label-${i}`}>Resultado</span>
                      <Select
                        value={g.result}
                        onValueChange={(v) => setGame(i, "result", v as Result)}
                      >
                        <SelectTrigger
                          aria-labelledby={`result-label-${i}`}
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
                  <DraftPicks
                    title="Nossos Picks"
                    values={g.ourPicks}
                    onChange={(values) => setGame(i, "ourPicks", values)}
                  />
                  <DraftPicks
                    title="Picks Adversários"
                    values={g.enemyPicks}
                    onChange={(values) => setGame(i, "enemyPicks", values)}
                  />
                  <div className={gridCls}>
                    <label className={labelCls}>
                      Nossos Bans (opcional)
                      <input
                        type="text"
                        value={g.ourBans}
                        onChange={(e) => setGame(i, "ourBans", e.target.value)}
                        className={fieldCls}
                      />
                    </label>
                    <label className={labelCls}>
                      Bans Adversários (opcional)
                      <input
                        type="text"
                        value={g.enemyBans}
                        onChange={(e) => setGame(i, "enemyBans", e.target.value)}
                        className={fieldCls}
                      />
                    </label>
                  </div>
                  <div className={cn(gridCls, "mb-0")}>
                    <label className={labelCls}>
                      Observações
                      <textarea
                        rows={2}
                        value={g.notes}
                        onChange={(e) => setGame(i, "notes", e.target.value)}
                        className={fieldCls}
                      />
                    </label>
                    <label className={labelCls}>
                      Imagem da scrim (opcional)
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => pickFile(i, e.target.files?.[0] ?? null, e.target)}
                        className={cn(
                          fieldCls,
                          "text-[0.84rem] file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-card-hover file:px-2.5 file:py-1 file:text-[0.8rem] file:font-semibold file:text-foreground",
                        )}
                      />
                    </label>
                  </div>
                  <PlayerKda
                    game={i + 1}
                    values={g.playerStats}
                    onChange={(values) => setGame(i, "playerStats", values)}
                  />
                  {g.file && (
                    <div className="mt-3 rounded-lg border border-border bg-card p-3">
                      <button
                        type="button"
                        disabled={readingGame !== null}
                        className={secondaryBtn}
                        onClick={() => g.file && readImage(i, g.file, "draft")}
                      >
                        {readingGame === i ? "Lendo imagem…" : "Preencher draft pela foto"}
                      </button>
                      <button
                        type="button"
                        disabled={readingGame !== null}
                        className={cn(secondaryBtn, "mt-2 ml-2")}
                        onClick={() => g.file && readImage(i, g.file, "nicks")}
                      >
                        Ler só nicks da FPP
                      </button>
                      <p className="my-2 text-xs text-muted-foreground">
                        Selecione o lado da FPP ({g.side}) antes de ler. A foto preenche os picks,
                        bans, KDA e apenas os nicks desse lado, sem salvar nada. Confira os campos
                        acima, corrija o que precisar e confirme. Campos ilegíveis ficam vazios. A
                        leitura usa IA e consome créditos.
                      </p>
                      {g.warnings.length > 0 && (
                        <ul className="mb-3 grid gap-1 text-xs text-warn">
                          {g.warnings.map((warning, index) => (
                            <li key={index}>{warning}</li>
                          ))}
                        </ul>
                      )}
                      <label className={labelCls}>
                        Nicks da FPP NOVA
                        <input
                          className={fieldCls}
                          value={g.nicks}
                          placeholder="Nicks separados por vírgula"
                          onChange={(e) =>
                            setGames((list) =>
                              list.map((item, j) =>
                                j === i
                                  ? {
                                      ...item,
                                      nicks: e.target.value,
                                      playerStats: emptyPlayerStats().map((row, index) => ({
                                        ...row,
                                        nick: parseNicks(e.target.value)[index] ?? "",
                                      })),
                                      reviewed: false,
                                      revision: item.revision + 1,
                                    }
                                  : item,
                              ),
                            )
                          }
                        />
                      </label>
                      <button
                        type="button"
                        disabled={readingGame !== null}
                        className={cn(secondaryBtn, "mt-2")}
                        onClick={() => setGame(i, "reviewed", true)}
                      >
                        {g.reviewed
                          ? "Draft e nicks confirmados"
                          : "Confirmar draft e nicks da FPP"}
                      </button>
                    </div>
                  )}
                </fieldset>
              ))}

              <button
                type="submit"
                disabled={addMutation.isPending}
                className="cursor-pointer rounded-lg bg-primary px-3.5 py-2.5 text-[0.86rem] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {addMutation.isPending
                  ? "Salvando…"
                  : games.length > 1
                    ? `Salvar bloco (${games.length} jogos)`
                    : "Salvar Scrim"}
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
              <details className="mb-3 rounded-lg border border-border p-3 text-xs text-muted-foreground">
                <summary className="cursor-pointer font-semibold">
                  O que significa o status?
                </summary>
                <p className="mt-2">
                  PERIGO: perdemos contra esse campeão em 3 ou mais partidas. BAN PRIORITÁRIO: foi
                  banido por qualquer lado em pelo menos metade das scrims. NORMAL: nenhum desses
                  limites foi atingido. É um alerta do histórico, não uma avaliação de força nem uma
                  tier list; poucos jogos e bans antigos ausentes podem distorcer a indicação.
                </p>
              </details>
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
                              <strong>
                                <ChampionLabel name={c.name} />
                              </strong>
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
              <label className="mt-3 flex w-fit flex-wrap items-center gap-1.5 text-[0.72rem] text-muted-foreground/60">
                Bans registrados a partir de
                <input
                  type="date"
                  disabled={!isModerator}
                  value={bansSince}
                  onChange={(e) => e.target.value && bansSinceMutation.mutate(e.target.value)}
                  className="rounded border-0 bg-transparent p-0 text-[0.72rem] text-muted-foreground/80 [color-scheme:dark] focus:outline-hidden focus:ring-1 focus:ring-ring"
                />
              </label>
            </>
          )}

          {tab === "problems" && (
            <>
              <input
                aria-label="Buscar campeão no contra"
                placeholder="Buscar campeão no contra..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className={cn(fieldCls, "mb-3 max-w-[320px]")}
              />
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
                            <strong>
                              <ChampionLabel name={c.name} />
                            </strong>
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
                          {query
                            ? "Nenhum campeão encontrado."
                            : "Nenhum campeão inimigo registrado ainda."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === "history" && (
            <input
              aria-label="Buscar no histórico"
              placeholder="Buscar adversário, campeão, nick ou data..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={cn(fieldCls, "mb-3")}
            />
          )}
          {tab === "history" &&
            (blocks.length ? (
              blocks.map((b) => {
                const first = b.games[0];
                if (!first) return null;
                const isBlock = b.games.length > 1 || first.seriesId !== null;
                return (
                  <article
                    key={b.key}
                    className="mb-3 rounded-[10px] border border-border bg-background p-3.5 last:mb-0"
                  >
                    {isBlock && (
                      <div className="mb-1 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                        <strong className="break-words">vs {first.opponent}</strong>
                        <span className="text-[0.84rem] text-muted-foreground">
                          {brDate(first.date)}
                        </span>
                        <Badge tone="warn">
                          {first.format === "Scrim" ? "BLOCO" : first.format}
                        </Badge>
                        <Badge tone={b.wins >= b.losses ? "win" : "loss"}>
                          {b.wins} × {b.losses}
                        </Badge>
                      </div>
                    )}
                    {b.games.map((s) => (
                      <div
                        key={s.id}
                        className={cn(isBlock && "mt-3 border-t border-dashed border-border pt-3")}
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
                            {isBlock ? (
                              <strong className="text-[0.8rem] uppercase text-side-blue">
                                Jogo {s.game}
                              </strong>
                            ) : (
                              <>
                                <strong className="break-words">vs {s.opponent}</strong>
                                <span className="text-[0.84rem] text-muted-foreground">
                                  {brDate(s.date)}
                                </span>
                                {s.format !== "Scrim" && <Badge tone="warn">{s.format}</Badge>}
                              </>
                            )}
                            <Badge tone={s.side === "Azul" ? "blue" : "red"}>{s.side}</Badge>
                            <Badge tone={s.result === "Vitória" ? "win" : "loss"}>{s.result}</Badge>
                          </div>
                          {isModerator && (
                            <button
                              type="button"
                              onClick={() => setToDelete(s)}
                              className="shrink-0 cursor-pointer rounded-lg border border-side-red/35 bg-side-red/15 px-2.5 py-1 text-[0.8rem] font-semibold text-side-red transition-colors hover:bg-side-red/25"
                            >
                              Excluir
                            </button>
                          )}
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
                        {!!s.playerNicks?.length && (
                          <p className="mt-2 text-[0.84rem] text-muted-foreground">
                            Jogadores: {s.playerNicks.join(", ")}
                          </p>
                        )}
                        {!!s.playerStats?.length && (
                          <div className="mt-2 grid gap-1 rounded-lg border border-border p-2 text-sm">
                            <strong>KDA da FPP</strong>
                            {s.playerStats.map((row, index) => (
                              <p key={index}>
                                {row.nick}: {row.kills ?? "—"} / {row.deaths ?? "—"} /{" "}
                                {row.assists ?? "—"}
                              </p>
                            ))}
                          </div>
                        )}
                        {s.notes && (
                          <p className="mt-2 text-[0.84rem] break-words text-muted-foreground">
                            Obs: {s.notes}
                          </p>
                        )}
                        {s.image &&
                          (imageUrls?.[s.image] ? (
                            <a
                              href={imageUrls[s.image]}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2.5 block"
                            >
                              <img
                                src={imageUrls[s.image]}
                                alt={`Imagem da scrim contra ${s.opponent}${isBlock ? `, jogo ${s.game}` : ""}`}
                                loading="lazy"
                                className="max-h-72 w-full rounded-lg border border-border bg-card object-contain"
                              />
                            </a>
                          ) : (
                            <div className="mt-2.5 h-40 rounded-lg border border-border bg-card" />
                          ))}
                      </div>
                    ))}
                  </article>
                );
              })
            ) : (
              <div className="px-3 py-7 text-center text-muted-foreground">
                {query
                  ? "Nenhuma scrim encontrada para essa pesquisa."
                  : "Nenhuma scrim registrada."}
              </div>
            ))}
        </section>
        {!isModerator && <ModeratorInvite isModerator={false} />}
      </div>

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir esta scrim?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete
                ? `vs ${toDelete.opponent} — ${brDate(toDelete.date)}${toDelete.seriesId ? `, jogo ${toDelete.game}` : ""}. `
                : ""}
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (toDelete) deleteMutation.mutate(toDelete);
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
          <div className="flex flex-wrap gap-2">
            {list.length
              ? list.map((name, index) => (
                  <span
                    key={`${name}-${index}`}
                    className="rounded-lg border border-border bg-background px-2 py-1"
                  >
                    <ChampionLabel name={name} />
                  </span>
                ))
              : "-"}
          </div>
        </div>
      ))}
    </div>
  );
}
