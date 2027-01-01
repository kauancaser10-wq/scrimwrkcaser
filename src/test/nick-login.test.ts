import { beforeEach, afterEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ profile: vi.fn(), user: vi.fn(), signIn: vi.fn(), eq: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: () => ({ select: () => ({ eq: (...args: unknown[]) => { mocks.eq(...args); return { maybeSingle: mocks.profile }; } }) }), auth: { admin: { getUserById: mocks.user } } } }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ auth: { signInWithPassword: mocks.signIn } }) }));
import { authenticateNick } from "@/lib/nick-login.server";
beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://test-auth.invalid");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test_fixture");
  mocks.profile.mockReset(); mocks.user.mockReset(); mocks.signIn.mockReset(); mocks.eq.mockClear();
});
afterEach(() => vi.unstubAllEnvs());
it("authenticates the existing account and returns only its session tokens", async () => {
  mocks.profile.mockResolvedValue({ data: { user_id: "existing-user" }, error: null });
  mocks.user.mockResolvedValue({ data: { user: { email: "test-caser@example.invalid" } }, error: null });
  mocks.signIn.mockResolvedValue({ data: { session: { access_token: "mock-access", refresh_token: "mock-refresh" } }, error: null });
  const result = await authenticateNick("kcaser10", "mock-password");
  expect(mocks.eq).toHaveBeenCalledWith("nick", "kcaser10");
  expect(mocks.user).toHaveBeenCalledWith("existing-user");
  expect(mocks.signIn).toHaveBeenCalledWith({ email: "test-caser@example.invalid", password: "mock-password" });
  expect(result).toEqual({ tokens: { access_token: "mock-access", refresh_token: "mock-refresh" }, error: null });
  expect(JSON.stringify(result)).not.toContain("@example.invalid");
});
it("does not reveal the account email or tokens after an incorrect password", async () => {
  mocks.profile.mockResolvedValue({ data: { user_id: "existing-user" }, error: null });
  mocks.user.mockResolvedValue({ data: { user: { email: "test-caser@example.invalid" } }, error: null });
  mocks.signIn.mockResolvedValue({ data: { session: null }, error: { code: "invalid_credentials" } });
  expect(await authenticateNick("kcaser10", "mock-wrong-password")).toEqual({ tokens: null, error: "Nick ou senha incorretos." });
});
it("uses the auth provider for unknown nicks without exposing a directory", async () => {
  mocks.profile.mockResolvedValue({ data: null, error: null });
  mocks.signIn.mockResolvedValue({ data: { session: null }, error: { code: "invalid_credentials" } });
  expect(await authenticateNick("unknown_fixture", "mock-password")).toEqual({ tokens: null, error: "Nick ou senha incorretos." });
  expect(mocks.user).not.toHaveBeenCalled();
  expect(mocks.signIn).toHaveBeenCalledTimes(1);
});