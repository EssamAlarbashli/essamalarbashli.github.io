export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Where v sits between a and b, clamped to 0–1. Every scroll beat is written in this unit. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** Fades in over [a, b] and out over [c, d]. */
export const windowed = (v: number, a: number, b: number, c: number, d: number) =>
  smooth(range(v, a, b)) * (1 - smooth(range(v, c, d)));
