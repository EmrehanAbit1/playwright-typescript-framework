/**
 * Converts seconds to milliseconds.
 * @param seconds - Timeout in seconds.
 * @returns Timeout in milliseconds.
 */
export function toMs(seconds: number): number {
  const safe = Number.isFinite(seconds) ? seconds : 0;
  return Math.max(0, safe) * 1000;
}
