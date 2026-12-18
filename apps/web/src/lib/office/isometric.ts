// Isometric projection helpers for the 2.5D office.

export const TILE_W = 64;
export const TILE_H = 32;

/** Convert a grid coordinate to isometric screen coordinates (top of the diamond). */
export function gridToScreen(gx: number, gy: number): { x: number; y: number } {
  return {
    x: (gx - gy) * (TILE_W / 2),
    y: (gx + gy) * (TILE_H / 2),
  };
}

/** Convert an isometric screen coordinate back to a grid coordinate. */
export function screenToGrid(sx: number, sy: number): { gx: number; gy: number } {
  const gx = sx / (TILE_W / 2) + sy / (TILE_H / 2);
  const gy = sy / (TILE_H / 2) - sx / (TILE_W / 2);
  return { gx: Math.round(gx), gy: Math.round(gy) };
}

/** Depth sort key for correct isometric overlap (topmost = highest x + y). */
export function depthOf(gx: number, gy: number): number {
  return gx + gy;
}
