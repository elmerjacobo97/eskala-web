/** Eskala "Peldaños" mark, one source of truth for the nav and OG cards. */
export const brandMarkViewBox = "0 0 8 8";

/** Three offset steps; the top one is the step still being climbed. */
export const brandMarkRects = [
  { x: 2, y: 0, width: 6, height: 2, isTopStep: true },
  { x: 1, y: 3, width: 6, height: 2, isTopStep: false },
  { x: 0, y: 6, width: 6, height: 2, isTopStep: false },
] as const;
