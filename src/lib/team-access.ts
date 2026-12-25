/** Joining by signup alone never grants access to the team's history. */
export function canReadTeam(isMember: boolean, isModerator: boolean): boolean {
  return isMember || isModerator;
}
