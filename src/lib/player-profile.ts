export type PlayerProfile = {
  avatar: string;
  bio: string;
  gamePosition: string;
  championPool: string;
};

export const EMPTY_PLAYER_PROFILE: PlayerProfile = {
  avatar: "",
  bio: "",
  gamePosition: "",
  championPool: "",
};

export const PLAYER_PROFILE_KEY_PREFIX = "scrimwrkcaser-profile-preview-";

export function readPlayerProfile(userId: string): PlayerProfile {
  try {
    const stored = localStorage.getItem(`${PLAYER_PROFILE_KEY_PREFIX}${userId}`);
    if (!stored) return EMPTY_PLAYER_PROFILE;
    const parsed = JSON.parse(stored) as Partial<PlayerProfile>;
    return {
      avatar: typeof parsed.avatar === "string" ? parsed.avatar : "",
      bio: typeof parsed.bio === "string" ? parsed.bio : "",
      gamePosition: typeof parsed.gamePosition === "string" ? parsed.gamePosition : "",
      championPool: typeof parsed.championPool === "string" ? parsed.championPool : "",
    };
  } catch {
    return EMPTY_PLAYER_PROFILE;
  }
}

export function savePlayerProfile(userId: string, profile: PlayerProfile) {
  localStorage.setItem(`${PLAYER_PROFILE_KEY_PREFIX}${userId}`, JSON.stringify(profile));
}
