import { describe, expect, it } from "vitest";
import {
  champStats,
  champStatus,
  nemesisAlerts,
  normalizeScrims,
  parseList,
  summarize,
  type Scrim,
} from "@/lib/scrims";

const scrim = (over: Partial<Scrim>): Scrim => ({
  id: 1,
  date: "2026-01-01",
  opponent: "Team Alpha",
  side: "Azul",
  result: "Vitória",
  ourPicks: [],
  enemyPicks: [],
  ourBans: [],
  enemyBans: [],
  notes: "",
  ...over,
});

const find = (scrims: Scrim[], name: string) => {
  const c = champStats(scrims).find((x) => x.name === name);
  if (!c) throw new Error(`missing ${name}`);
  return c;
};

describe("scrims", () => {
  it("splits by comma and capitalises names", () => {
    expect(parseList(" gwen, HECARIM ,, aatrox")).toEqual(["Gwen", "Hecarim", "Aatrox"]);
  });

  it("computes overall and per-side win rates", () => {
    const s = summarize([
      scrim({ side: "Azul", result: "Vitória" }),
      scrim({ side: "Azul", result: "Derrota" }),
      scrim({ side: "Vermelho", result: "Vitória" }),
    ]);
    expect(s).toEqual({ total: 3, winRate: 67, blueWinRate: 50, redWinRate: 100 });
  });

  it("counts a champion once per game for appearance and ban rate", () => {
    const list = [
      scrim({ ourBans: ["Lulu"], enemyBans: ["Lulu"] }),
      scrim({ ourPicks: ["Lulu"] }),
    ];
    const lulu = find(list, "Lulu");
    expect(lulu.gamesAppeared).toBe(2);
    expect(lulu.gamesBanned).toBe(1);
    expect(lulu.ourPicks).toBe(1);
    expect(lulu.ourWins).toBe(1);
  });

  it("flags an enemy champion as danger from 3 losses against", () => {
    const loss = scrim({ result: "Derrota", enemyPicks: ["Yone"] });
    expect(nemesisAlerts(champStats([loss, loss]))).toHaveLength(0);
    const three = [loss, loss, loss, scrim({ enemyPicks: ["Yone"] })];
    const yone = find(three, "Yone");
    expect(yone.enemyGames).toBe(4);
    expect(yone.enemyLosses).toBe(3);
    expect(champStatus(yone, 4)).toBe("danger");
    expect(nemesisAlerts(champStats(three)).map((c) => c.name)).toEqual(["Yone"]);
  });

  it("marks a champion banned in half the games as priority ban", () => {
    const list = [scrim({ ourBans: ["Zed"] }), scrim({})];
    expect(champStatus(find(list, "Zed"), 2)).toBe("priority-ban");
    expect(champStatus(find([...list, scrim({})], "Zed"), 3)).toBe("normal");
  });

  it("rejects backups that are not a list", () => {
    expect(normalizeScrims({ a: 1 })).toBeNull();
    expect(normalizeScrims([{ opponent: "X", ourPicks: ["Gwen", 3] }])?.[0]).toMatchObject({
      opponent: "X",
      ourPicks: ["Gwen"],
      enemyBans: [],
    });
  });
});
