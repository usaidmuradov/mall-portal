/**
 * Mall opening hours (Stage 6.8): every day 10:00–22:00 Asia/Tashkent.
 * Uzbekistan is UTC+5 all year (no DST), so the offset is a constant.
 */

export const MALL_OPEN_MINUTES = 10 * 60; // 10:00
export const MALL_CLOSE_MINUTES = 22 * 60; // 22:00
export const MALL_OPEN_LABEL = "10:00";
export const MALL_CLOSE_LABEL = "22:00";

const TASHKENT_OFFSET_MINUTES = 5 * 60;
const DAY_MINUTES = 24 * 60;

/** Minutes since midnight in Asia/Tashkent. */
export function tashkentMinutes(now: Date): number {
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  return (utcMinutes + TASHKENT_OFFSET_MINUTES) % DAY_MINUTES;
}

/** True inside the open interval [10:00, 22:00) in Tashkent time. */
export function mallIsOpenAt(now: Date): boolean {
  const minutes = tashkentMinutes(now);
  return minutes >= MALL_OPEN_MINUTES && minutes < MALL_CLOSE_MINUTES;
}

/** "YYYY-MM-DD" for the Tashkent calendar day (daily store rotation key). */
export function tashkentDateKey(now: Date): string {
  const shifted = new Date(now.getTime() + TASHKENT_OFFSET_MINUTES * 60_000);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const day = String(shifted.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Server wrappers — the only places that read the clock. Components stay pure
 * functions of their props (docs/lessons.md 2026-12-22, react-hooks/purity).
 */
export function mallIsOpenNow(): boolean {
  return mallIsOpenAt(new Date());
}

export function tashkentToday(): string {
  return tashkentDateKey(new Date());
}
