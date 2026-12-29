/** SIGNED_IN also fires when returning to a browser tab: that is not a new identity. */
export function shouldRefreshIdentity(event: string, previousId: string | null, nextId: string | null): boolean {
  if (event === "USER_UPDATED") return true;
  if (event !== "SIGNED_IN" && event !== "SIGNED_OUT") return false;
  return previousId !== nextId;
}