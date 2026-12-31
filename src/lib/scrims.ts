export const STORAGE_KEY = "scrim_db_v2";
import { normalizePlayerStats, type PlayerStat } from "@/lib/player-stats";
export const DANGER_LOSSES = 3;

export type Side = "Azul" | "Vermelho";
/** The team this database belongs to. */
export const TEAM_NAME = "FPP NOVA";

export type Result = "Vitória" | "Derrota";
export const FORMATS = ["Scrim", "MD3", "Camp"] as const;
export type Format = (typeof FORMATS)[number];
export const PICK_LANES = ["Top", "Jungle", "Mid", "ADC", "Suporte"] as const;

/** Keep punctuation variants of these champions together in picks, bans and reports. */
export function normalizeChampionName(name: string): string {
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (key === "kaisa") return "Kaisa";
  if (key === "ksante") return "Ksante";
  return name;
}

/** Each slot is one champion, including names with spaces, without comma separators. */
export function parsePickSlots(slots: string[]): string[] {
  return slots.slice(0, PICK_LANES.length)
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => normalizeChampionName(name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()));
}

export interface Scrim {
  /** Number in old backups, text once the scrim is stored in the account. */
  id: number | string;
  date: string;
  opponent: string;
  side: Side;
  result: Result;
  ourPicks: string[];
  enemyPicks: string[];
  ourBans: string[];
  enemyBans: string[];
  notes: string;
  /** Scrim, MD3 or Camp. */
  format: Format;
  /** Games registered together share this; null for a single game. */
  seriesId: string | null;
  /** Position of the game inside its block, starting at 1. */
  game: number;
  /** Where the attached image is stored in the account; null without one. */
  image: string | null;
  playerNicks?: string[];
  playerStats?: PlayerStat[];
}

export interface ChampStats {
  name: string;
  ourPicks: number;
  ourWins: number;
  gamesBanned: number;
  gamesAppeared: number;
  enemyGames: number;
  enemyLosses: number;
}

/** "gwen,  LEE sin" -> ["Gwen", "Lee sin"] — same normalisation as the original tool. */
export function parseList(input: string): string[] {
  return input
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => normalizeChampionName(x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()));
}

export function pct(part: number, total: number): number {
  return total ? Math.round((part / total) * 100) : 0;
}

export function summarize(scrims: Scrim[]) {
  const isWin = (s: Scrim) => s.result === "Vitória";
  const blue = scrims.filter((s) => s.side === "Azul");
  const red = scrims.filter((s) => s.side === "Vermelho");
  return {
    total: scrims.length,
    winRate: pct(scrims.filter(isWin).length, scrims.length),
    blueWinRate: pct(blue.filter(isWin).length, blue.length),
    redWinRate: pct(red.filter(isWin).length, red.length),
  };
}

export function champStats(scrims: Scrim[]): ChampStats[] {
  const map = new Map<string, ChampStats>();
  const ensure = (name: string): ChampStats => {
    let entry = map.get(name);
    if (!entry) {
      entry = {
        name,
        ourPicks: 0,
        ourWins: 0,
        gamesBanned: 0,
        gamesAppeared: 0,
        enemyGames: 0,
        enemyLosses: 0,
      };
      map.set(name, entry);
    }
    return entry;
  };

  for (const s of scrims) {
    const isWin = s.result === "Vitória";
    const appeared = new Set<string>();
    const banned = new Set<string>();

    for (const c of s.ourPicks.map(normalizeChampionName)) {
      const o = ensure(c);
      o.ourPicks++;
      if (isWin) o.ourWins++;
      appeared.add(c);
    }
    for (const c of s.enemyPicks.map(normalizeChampionName)) {
      const o = ensure(c);
      o.enemyGames++;
      if (!isWin) o.enemyLosses++;
      appeared.add(c);
    }
    for (const c of [...s.ourBans, ...s.enemyBans].map(normalizeChampionName)) {
      ensure(c);
      banned.add(c);
      appeared.add(c);
    }
    appeared.forEach((c) => ensure(c).gamesAppeared++);
    banned.forEach((c) => ensure(c).gamesBanned++);
  }
  return [...map.values()];
}

export type ChampStatus = "danger" | "priority-ban" | "normal";

export function champStatus(c: ChampStats, totalScrims: number): ChampStatus {
  if (c.enemyLosses >= DANGER_LOSSES) return "danger";
  if (c.gamesBanned / (totalScrims || 1) >= 0.5) return "priority-ban";
  return "normal";
}

/** Enemy champions we lost against 3+ times, worst first. */
export function nemesisAlerts(stats: ChampStats[]): ChampStats[] {
  return stats
    .filter((c) => c.enemyLosses >= DANGER_LOSSES)
    .sort((a, b) => b.enemyLosses - a.enemyLosses);
}

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

const asFormat = (v: unknown): Format => FORMATS.find((f) => f === v) ?? "Scrim";

/** Reads a backup or stored value; returns null when it is not a list of scrims. */
export function normalizeScrims(data: unknown): Scrim[] | null {
  if (!Array.isArray(data)) return null;
  const out: Scrim[] = [];
  data.forEach((raw, i) => {
    if (!raw || typeof raw !== "object") return;
    const r = raw as Record<string, unknown>;
    out.push({
      id: typeof r["id"] === "number" || typeof r["id"] === "string" ? r["id"] : Date.now() + i,
      date: typeof r["date"] === "string" ? r["date"] : "",
      opponent: typeof r["opponent"] === "string" ? r["opponent"] : "",
      side: r["side"] === "Vermelho" ? "Vermelho" : "Azul",
      result: r["result"] === "Vitória" ? "Vitória" : "Derrota",
      ourPicks: strings(r["ourPicks"]),
      enemyPicks: strings(r["enemyPicks"]),
      ourBans: strings(r["ourBans"]),
      enemyBans: strings(r["enemyBans"]),
      notes: typeof r["notes"] === "string" ? r["notes"] : "",
      ...(Array.isArray(r["playerNicks"]) ? { playerNicks: strings(r["playerNicks"]) } : {}),
      ...(Array.isArray(r["playerStats"]) ? { playerStats: normalizePlayerStats(r["playerStats"]) } : {}),
      format: asFormat(r["format"]),
      seriesId: typeof r["seriesId"] === "string" && r["seriesId"] ? r["seriesId"] : null,
      game: typeof r["game"] === "number" && r["game"] >= 1 ? Math.floor(r["game"]) : 1,
      image: typeof r["image"] === "string" && r["image"] ? r["image"] : null,
    });
  });
  return out;
}

/** A scrim as stored in the account. */
export interface ScrimRow {
  id: string;
  played_on: string | null;
  opponent: string;
  side: string;
  result: string;
  our_picks: string[];
  enemy_picks: string[];
  our_bans: string[];
  enemy_bans: string[];
  notes: string;
  format: string;
  series_id: string | null;
  game_number: number;
  image_path: string | null;
  player_nicks: string[];
  player_stats?: unknown;
}

const isUuid = (v: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export function toRow(s: Omit<Scrim, "id">): Omit<ScrimRow, "id" | "player_stats"> & { player_stats: PlayerStat[] } {
  return {
    played_on: isDate(s.date) ? s.date : null,
    opponent: s.opponent,
    side: s.side,
    result: s.result,
    our_picks: s.ourPicks,
    enemy_picks: s.enemyPicks,
    our_bans: s.ourBans,
    enemy_bans: s.enemyBans,
    notes: s.notes,
    format: s.format,
    series_id: s.seriesId && isUuid(s.seriesId) ? s.seriesId : null,
    game_number: s.game,
    image_path: s.image,
    player_nicks: s.playerNicks ?? [],
    player_stats: normalizePlayerStats(s.playerStats),
  };
}

export function fromRow(r: ScrimRow): Scrim {
  const playerStats = normalizePlayerStats(r.player_stats);
  return {
    id: r.id,
    date: r.played_on ?? "",
    opponent: r.opponent,
    side: r.side === "Vermelho" ? "Vermelho" : "Azul",
    result: r.result === "Vitória" ? "Vitória" : "Derrota",
    ourPicks: r.our_picks,
    enemyPicks: r.enemy_picks,
    ourBans: r.our_bans,
    enemyBans: r.enemy_bans,
    notes: r.notes,
    format: asFormat(r.format),
    seriesId: r.series_id,
    game: r.game_number,
    image: r.image_path,
    ...(r.player_nicks.length ? { playerNicks: r.player_nicks } : {}),
    ...(playerStats.length ? { playerStats } : {}),
  };
}

export interface SeriesBlock {
  key: string;
  /** Games in playing order (Jogo 1, 2, 3…). */
  games: Scrim[];
  wins: number;
  losses: number;
}

/** Groups games registered together into one block, keeping the history order (newest block first). */
export function groupSeries(scrims: Scrim[]): SeriesBlock[] {
  const blocks = new Map<string, SeriesBlock>();
  for (const s of scrims) {
    const key = s.seriesId ?? `single-${s.id}`;
    let block = blocks.get(key);
    if (!block) {
      block = { key, games: [], wins: 0, losses: 0 };
      blocks.set(key, block);
    }
    block.games.push(s);
    if (s.result === "Vitória") block.wins++;
    else block.losses++;
  }
  const out = [...blocks.values()];
  out.forEach((b) => b.games.sort((a, c) => a.game - c.game));
  return out;
}
