export const STORAGE_KEY = "scrim_db_v2";
export const DANGER_LOSSES = 3;

export type Side = "Azul" | "Vermelho";
export type Result = "Vitória" | "Derrota";

export interface Scrim {
  id: number;
  date: string;
  opponent: string;
  side: Side;
  result: Result;
  ourPicks: string[];
  enemyPicks: string[];
  ourBans: string[];
  enemyBans: string[];
  notes: string;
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
    .map((x) => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase());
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

    for (const c of s.ourPicks) {
      const o = ensure(c);
      o.ourPicks++;
      if (isWin) o.ourWins++;
      appeared.add(c);
    }
    for (const c of s.enemyPicks) {
      const o = ensure(c);
      o.enemyGames++;
      if (!isWin) o.enemyLosses++;
      appeared.add(c);
    }
    for (const c of [...s.ourBans, ...s.enemyBans]) {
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

/** Reads a backup or stored value; returns null when it is not a list of scrims. */
export function normalizeScrims(data: unknown): Scrim[] | null {
  if (!Array.isArray(data)) return null;
  const out: Scrim[] = [];
  data.forEach((raw, i) => {
    if (!raw || typeof raw !== "object") return;
    const r = raw as Record<string, unknown>;
    out.push({
      id: typeof r["id"] === "number" ? r["id"] : Date.now() + i,
      date: typeof r["date"] === "string" ? r["date"] : "",
      opponent: typeof r["opponent"] === "string" ? r["opponent"] : "",
      side: r["side"] === "Vermelho" ? "Vermelho" : "Azul",
      result: r["result"] === "Vitória" ? "Vitória" : "Derrota",
      ourPicks: strings(r["ourPicks"]),
      enemyPicks: strings(r["enemyPicks"]),
      ourBans: strings(r["ourBans"]),
      enemyBans: strings(r["enemyBans"]),
      notes: typeof r["notes"] === "string" ? r["notes"] : "",
    });
  });
  return out;
}
