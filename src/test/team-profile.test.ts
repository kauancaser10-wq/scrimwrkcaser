import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  readPlayerProfile,
  savePlayerProfile,
  PLAYER_PROFILE_KEY_PREFIX,
} from "@/lib/player-profile";
import { readSelectedTeam, saveCustomTeam, selectTeam, type Team } from "@/lib/team-lobby";

describe("team and player profile preferences", () => {
  const storage = new Map<string, string>();

  beforeEach(() => {
    storage.clear();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
        removeItem: (key: string) => storage.delete(key),
        clear: () => storage.clear(),
      },
    });
  });

  afterEach(() => {
    storage.clear();
  });

  it("reads a saved champion pool and supports profiles saved before the pool field existed", () => {
    savePlayerProfile("player-1", {
      avatar: "",
      bio: "Jungle main",
      gamePosition: "Jungle",
      championPool: "Lee Sin, Vi",
    });
    localStorage.setItem(
      `${PLAYER_PROFILE_KEY_PREFIX}player-2`,
      JSON.stringify({ bio: "Mid main" }),
    );

    expect(readPlayerProfile("player-1")).toMatchObject({
      bio: "Jungle main",
      championPool: "Lee Sin, Vi",
    });
    expect(readPlayerProfile("player-2").championPool).toBe("");
  });

  it("pins a selected team and its role separately for each account", () => {
    const team: Team = {
      id: "red-wolves",
      name: "Red Wolves",
      tag: "RW",
      role: "Capitão / Moderador",
      createdAt: "2027-01-01",
      ownerId: "captain",
    };
    saveCustomTeam(team);

    selectTeam(team, "captain", "Capitão / Moderador");
    selectTeam(team, "member", "Membro");

    expect(readSelectedTeam("captain")).toMatchObject({
      id: team.id,
      role: "Capitão / Moderador",
    });
    expect(readSelectedTeam("member")).toMatchObject({
      id: team.id,
      role: "Membro",
    });
    expect(readSelectedTeam("other-account").id).toBe("fpp-nova");
  });
});
