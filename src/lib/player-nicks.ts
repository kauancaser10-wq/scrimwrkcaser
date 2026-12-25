/** Preserve spelling and case: nicknames aren't champion names. */
export function parseNicks(text: string): string[] {
  return text
    .split(/[,\n]/)
    .map((n) => n.trim())
    .filter(Boolean)
    .slice(0, 10);
}

export function canSaveNicks(reading: boolean, reviewed: boolean): boolean {
  return !reading && reviewed;
}
