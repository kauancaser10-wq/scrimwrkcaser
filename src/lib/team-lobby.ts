export type Team = {
  id: string;
  name: string;
  tag: string;
  role: "Capitão / Moderador" | "Membro";
  createdAt: string;
  ownerId?: string;
};

export type Suggestion = {
  id: string;
  text: string;
  author: string;
  createdAt: string;
};

export const TEAMS_KEY = "scrimwrkcaser-teams";
export const SELECTED_TEAM_KEY = "scrimwrkcaser-selected-team";
export const SUGGESTIONS_KEY = "scrimwrkcaser-suggestions";
export const WHATSAPP_KEY = "scrimwrkcaser-whatsapp";

export const DEFAULT_TEAM: Team = {
  id: "fpp-nova",
  name: "FPP NOVA",
  tag: "FPP",
  role: "Membro",
  createdAt: "2026-12-25",
};

export function readTeams(): Team[] {
  if (typeof window === "undefined") return [DEFAULT_TEAM];
  try {
    const custom = JSON.parse(localStorage.getItem(TEAMS_KEY) ?? "[]") as Team[];
    return [DEFAULT_TEAM, ...custom.filter((team) => team.id !== DEFAULT_TEAM.id)];
  } catch {
    return [DEFAULT_TEAM];
  }
}

export function saveCustomTeam(team: Team) {
  const custom = readTeams().filter((item) => item.id !== DEFAULT_TEAM.id);
  localStorage.setItem(TEAMS_KEY, JSON.stringify([...custom, team]));
}

function selectedTeamKey(userId?: string) {
  return userId ? `${SELECTED_TEAM_KEY}:${userId}` : SELECTED_TEAM_KEY;
}

function teamRoleKey(userId: string, teamId: string) {
  return `scrimwrkcaser-team-role:${userId}:${teamId}`;
}

export function readSelectedTeam(userId?: string): Team {
  if (typeof window === "undefined") return DEFAULT_TEAM;
  const id = localStorage.getItem(selectedTeamKey(userId));
  const team = readTeams().find((item) => item.id === id) ?? DEFAULT_TEAM;
  if (!userId) return team;
  return {
    ...team,
    role:
      localStorage.getItem(teamRoleKey(userId, team.id)) === "Capitão / Moderador"
        ? "Capitão / Moderador"
        : "Membro",
  };
}

export function selectTeam(team: Team, userId?: string, role: Team["role"] = team.role) {
  localStorage.setItem(selectedTeamKey(userId), team.id);
  if (userId) localStorage.setItem(teamRoleKey(userId, team.id), role);
}
