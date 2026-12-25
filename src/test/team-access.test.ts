import { expect, it } from "vitest";
import { canReadTeam } from "@/lib/team-access";
it("only approved members and moderators can see the team history", () => {
  expect(canReadTeam(false, false)).toBe(false);
  expect(canReadTeam(true, false)).toBe(true);
  expect(canReadTeam(false, true)).toBe(true);
});
