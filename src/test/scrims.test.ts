import { describe, expect, it } from "vitest";
import {
  champStats,
  groupSeries,
  fromRow,
  toRow,
  champStatus,
  nemesisAlerts,
  normalizeScrims,
  parseList,
  parsePickSlots,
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
  format: "Scrim",
  seriesId: null,
  game: 1,
  image: null,
  ...over,
});

const find = (scrims: Scrim[], name: string) => {
  const c = champStats(scrims).find((x) => x.name === name);
  if (!c) throw new Error(`missing ${name}`);
  return c;
};

describe("scrims", () => {
  it("removes quote variants of Kaisa and Ksante from typed picks and bans", () => {
    expect(parseList(`kai"sa, kai'sa, kaisa, k"sante, k’sante, ksante`)).toEqual([
      "Kaisa", "Kaisa", "Kaisa", "Ksante", "Ksante", "Ksante",
    ]);
    expect(parsePickSlots(["Kai'Sa", 'K"Sante'])).toEqual(["Kaisa", "Ksante"]);
  });

  it("combines old quoted names and new names without double-counting bans in a game", () => {
    const stats = champStats([
      scrim({ ourBans: ["Kai'Sa", 'K"Sante'], enemyBans: ["Kaisa", "Ksante"] }),
      scrim({ ourPicks: ["Kaisa"], enemyPicks: ["K’Sante"], result: "Derrota" }),
    ]);
    expect(stats).toHaveLength(2);
    expect(stats.find((c) => c.name === "Kaisa")).toMatchObject({ gamesBanned: 1, gamesAppeared: 2, ourPicks: 1 });
    expect(stats.find((c) => c.name === "Ksante")).toMatchObject({ gamesBanned: 1, gamesAppeared: 2, enemyLosses: 1 });
  });
  it("reads five lane slots without requiring commas or splitting champion names with spaces", () => {
    expect(parsePickSlots([" gwen ", "LEE SIN", "aurelion sol", "Miss Fortune", "lulu"])).toEqual([
      "Gwen", "Lee sin", "Aurelion sol", "Miss fortune", "Lulu",
    ]);
  });

  it("keeps incomplete drafts valid and ignores empty slots", () => {
    expect(parsePickSlots(["", "Lee Sin", " ", "", "Lulu"])).toEqual(["Lee sin", "Lulu"]);
    expect(parsePickSlots(["", "", "", "", ""])).toEqual([]);
  });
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
    const list = [scrim({ ourBans: ["Lulu"], enemyBans: ["Lulu"] }), scrim({ ourPicks: ["Lulu"] })];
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

describe("account storage format", () => {
  it("keeps every field of a scrim when it is saved to the account and read back", () => {
    const original = scrim({
      side: "Vermelho",
      result: "Derrota",
      ourPicks: ["Gwen", "Lulu"],
      enemyPicks: ["Yasuo"],
      ourBans: ["Zed"],
      enemyBans: ["Lee sin"],
      notes: "early ruim",
      format: "MD3",
      seriesId: "0b0e6a52-7d0c-4e1c-9a53-1f2f3a4b5c6d",
      game: 2,
      image: "user/print.png",
    });
    expect(fromRow({ id: "abc", ...toRow(original) })).toEqual({ ...original, id: "abc" });
  });

  it("stores a scrim from an old backup without a valid date instead of rejecting it", () => {
    expect(toRow(scrim({ date: "" })).played_on).toBeNull();
    expect(fromRow({ id: "x", ...toRow(scrim({ date: "" })) }).date).toBe("");
  });
  it("keeps the reviewed KDA in Cloud storage and JSON backups", () => {
    const original = scrim({ playerStats: [{ nick: "Caser", kills: 8, deaths: 4, assists: 12 }] });
    expect(fromRow({ id: "abc", ...toRow(original) }).playerStats).toEqual(original.playerStats);
    expect(normalizeScrims(JSON.parse(JSON.stringify([original])))?.[0]?.playerStats).toEqual(original.playerStats);
  });
});

describe("blocks of games", () => {
  it("keeps the 3 games of a block together, in playing order, with the score", () => {
    const blocks = groupSeries([
      scrim({ id: "c", seriesId: "s1", game: 3, result: "Vitória" }),
      scrim({ id: "b", seriesId: "s1", game: 2, result: "Derrota" }),
      scrim({ id: "a", seriesId: "s1", game: 1, result: "Vitória" }),
      scrim({ id: "solo" }),
    ]);
    expect(blocks).toHaveLength(2);
    expect(blocks[0]?.games.map((g) => g.id)).toEqual(["a", "b", "c"]);
    expect([blocks[0]?.wins, blocks[0]?.losses]).toEqual([2, 1]);
    expect(blocks[1]?.games).toHaveLength(1);
  });
});
