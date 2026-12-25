import { expect, it } from "vitest";
import { suggestedTier, parseMatchups, validateMatchups, validInviteFormat } from "@/lib/team-meta";
it("waits for five team picks before suggesting a tier", () => {
  expect(suggestedTier(0,0)).toBeNull();
  expect(suggestedTier(4,4)).toBeNull();
  expect(suggestedTier(5,4)).toBe("S+");
});
it("grades team win rate using the displayed boundaries", () => {
  expect(suggestedTier(20,16)).toBe("S+");
  expect(suggestedTier(20,15)).toBe("S");
  expect(suggestedTier(20,13)).toBe("S");
  expect(suggestedTier(20,12)).toBe("A");
  expect(suggestedTier(20,10)).toBe("A");
  expect(suggestedTier(20,9)).toBe("B");
  expect(suggestedTier(20,7)).toBe("B");
  expect(suggestedTier(20,6)).toBe("C");
});
it("recognizes configured responses and removes repeats", () => {
  expect(parseMatchups("Poppy, Nunu, Skarner, Vi, poppy", "leesin")).toEqual(["poppy","nunuwillump","skarner","vi"]);
  expect(parseMatchups('kai"sa',"leesin")).toEqual(["kaisa"]);
  expect(parseMatchups("", "leesin")).toEqual([]);
});
it("rejects unknown, self and conflicting matchups", () => {
  expect(() => parseMatchups("inventado", "leesin")).toThrow();
  expect(() => parseMatchups("Lee Sin", "leesin")).toThrow();
  expect(() => validateMatchups(["poppy"],["poppy"])).toThrow();
  expect(() => validateMatchups(["poppy"],["vi"])).not.toThrow();
});
it("requires a complete generated invite format, not a short PIN", () => {
  expect(validInviteFormat("1234")).toBe(false);
  expect(validInviteFormat("a".repeat(64))).toBe(true);
  expect(validInviteFormat("z".repeat(11))).toBe(false);
  expect(validInviteFormat("z".repeat(12))).toBe(true);
  expect(validInviteFormat("z".repeat(129))).toBe(false);
});
