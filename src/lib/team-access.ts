/** Only the server-granted member or moderator role opens team data. */
export function canReadTeam(isMember: boolean, isModerator: boolean): boolean {
  return isMember || isModerator;
}
