import { describe, expect, it } from "vitest";
import { canSaveNicks, parseNicks } from "@/lib/player-nicks";
describe("player nicks confirmation", () => {
  it("preserves nickname spelling", () =>
    expect(parseNicks(" Caser10, FPP NOVA\nKaUaN ")).toEqual(["Caser10", "FPP NOVA", "KaUaN"]));
  it("keeps at most the five players on the team", () => {
    expect(parseNicks("A, B, C, D, E, F")).toEqual(["A","B","C","D","E"]);
  });
  it("requires confirmation before registering", () => {
    expect(canSaveNicks(false, false)).toBe(false);
    expect(canSaveNicks(true, true)).toBe(false);
    expect(canSaveNicks(false, true)).toBe(true);
  });
});
