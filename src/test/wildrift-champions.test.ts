import { describe, expect, it } from "vitest";
import { filterChampions, findChampion } from "@/lib/wildrift-champions";

describe("Wild Rift champion selection", () => {
  it("matches champion names without punctuation or case differences", () => {
    expect(findChampion("kai sa")?.name).toBe("Kaisa");
    expect(findChampion('kai"sa')?.name).toBe("Kaisa");
    expect(findChampion('k"sante')?.name).toBe("Ksante");
    expect(filterChampions("LEE SIN", "Todas").map((c) => c.name)).toEqual(["Lee Sin"]);
  });
  it("filters by lane while allowing off-lane picks in Todas", () => {
    expect(filterChampions("gwen", "Top").map((c) => c.name)).toEqual(["Gwen"]);
    expect(filterChampions("gwen", "Suporte")).toEqual([]);
    expect(filterChampions("gwen", "Todas").map((c) => c.name)).toEqual(["Gwen"]);
  });
  it("shows multi-role champions in each supported lane and in Todas", () => {
    expect(filterChampions("brand", "Suporte").map((c) => c.name)).toEqual(["Brand"]);
    expect(filterChampions("brand", "Mid").map((c) => c.name)).toEqual(["Brand"]);
    expect(filterChampions("brand", "Todas").map((c) => c.name)).toEqual(["Brand"]);
  });
});
