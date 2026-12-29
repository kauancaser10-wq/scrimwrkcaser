import { expect, it } from "vitest";
import { shouldRefreshIdentity } from "@/lib/auth-events";
it("does not reload the draft when the same account returns to a tab", () => {
  expect(shouldRefreshIdentity("SIGNED_IN", "caser", "caser")).toBe(false);
  expect(shouldRefreshIdentity("TOKEN_REFRESHED", "caser", "caser")).toBe(false);
  expect(shouldRefreshIdentity("INITIAL_SESSION", null, "caser")).toBe(false);
});
it("refreshes on a real identity change or profile update", () => {
  expect(shouldRefreshIdentity("SIGNED_IN", null, "caser")).toBe(true);
  expect(shouldRefreshIdentity("SIGNED_IN", "caser", "member")).toBe(true);
  expect(shouldRefreshIdentity("SIGNED_OUT", "caser", null)).toBe(true);
  expect(shouldRefreshIdentity("USER_UPDATED", "caser", "caser")).toBe(true);
});