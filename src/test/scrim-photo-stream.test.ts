import { beforeEach, expect, it, vi } from "vitest";
const gateway = vi.hoisted(() => ({ stream: vi.fn() }));
vi.mock("@lovable.dev/ai-gateway", () => ({ streamResponse: gateway.stream }));
import { readScrimPhoto } from "@/lib/scrim-photo.server";
const result = { blue: { picks: ["Gwen","Vi","Ahri","Kaisa","Lulu"], bans: [], nicks: ["Caser"], kda: [{ kills: 8, deaths: 4, assists: 12 }] }, red: { picks: [null,null,null,null,null], bans: [], nicks: [], kda: [] }, warnings: [] };
beforeEach(() => gateway.stream.mockReset());
it("accepts completed output even when the gateway sends no text deltas", async () => {
  gateway.stream.mockResolvedValue((async function* () { yield { type: "response.completed", response: { output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(result) }] }] } }; })());
  const reading = await readScrimPhoto("data:image/png;base64,YQ==", "Azul", "draft");
  expect(reading.ourPicks).toEqual(result.blue.picks);
  expect(reading.playerStats).toEqual([{ nick: "Caser", kills: 8, deaths: 4, assists: 12 }]);
});
it("does not parse or save a partial JSON stream without completion", async () => {
  gateway.stream.mockResolvedValue((async function* () { yield { type: "response.output_text.delta", delta: JSON.stringify(result) }; })());
  await expect(readScrimPhoto("data:image/png;base64,YQ==", "Azul", "draft")).rejects.toThrow("Incomplete photo reading");
});