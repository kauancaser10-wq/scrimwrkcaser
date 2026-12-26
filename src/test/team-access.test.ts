import { expect, it } from "vitest";
import { canReadTeam } from "@/lib/team-access";
it("keeps a signed-in but unapproved account out of team history", () => {
  expect(canReadTeam(false, false)).toBe(false);
});
it("allows approved read-only members and moderators to view team history", () => {
  expect(canReadTeam(true, false)).toBe(true);
  expect(canReadTeam(false, true)).toBe(true);
});
