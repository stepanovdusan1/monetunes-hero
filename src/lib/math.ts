/** Small numeric helpers shared by every animation on the page. Shares run from 0 to 1. */

export function clamp(value: number, minimum = 0, maximum = 1): number {
  return value < minimum ? minimum : value > maximum ? maximum : value;
}

export function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share;
}

/** Moves a value toward a target at a rate per second, the same at any frame rate. */
export function approach(
  current: number,
  target: number,
  rate: number,
  deltaSeconds: number,
): number {
  return current + (target - current) * (1 - Math.exp(-rate * deltaSeconds));
}

/** How far `value` has come from `start` to `end`, from 0 to 1. */
export function within(start: number, end: number, value: number): number {
  return clamp((value - start) / (end - start));
}

export function smoothStep(share: number): number {
  return share * share * (3 - 2 * share);
}
