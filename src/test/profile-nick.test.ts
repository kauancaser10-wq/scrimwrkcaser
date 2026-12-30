import { expect, it } from "vitest";
import { profileNickSchema } from "@/lib/profile-nick";
it("uses one lowercase nick regardless of casing or surrounding spaces", () => {
  expect(profileNickSchema.parse(" KCaser10 ")).toBe("kcaser10");
});
it("does not accept an email or an empty nick as a profile username", () => {
  expect(profileNickSchema.safeParse("person@example.org").success).toBe(false);
  expect(profileNickSchema.safeParse("").success).toBe(false);
  expect(profileNickSchema.safeParse("kcaser10").success).toBe(true);
});