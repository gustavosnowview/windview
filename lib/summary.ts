// The short forecast paragraph at the top of each spot page ("Right now at Preá: 18 kn from the
// east…"). Search engines read it as the page's own text, and it changes with every forecast run.
// Only facts from the forecast, no judgement of the conditions.
import type { Day, Hour } from './types';

/** Same band as the "hours with wind" in the next-days panel. */
export const RIDE_MIN = 14, RIDE_MAX = 35;

export type Summary = {
  /** Longest unbroken run of daylight hours left today with RIDE_MIN–RIDE_MAX kn, and its strongest wind. */
  today: { from: number; to: number; peak: number } | null;
  /** Strongest daylight wind left today when no hour reaches RIDE_MIN (null at night). */
  todayPeak: number | null;
  /** Tomorrow's daylight mean wind, its direction and the hours with wind. */
  tomorrow: { wind: number; dir: number; ride: number } | null;
};

/** hours start at the current local hour; days[0] is today, or tomorrow once today's light is over. */
export function summarize(hours: Hour[], days: Day[], localTime: string): Summary {
  const rest: Hour[] = [];
  for (let i = 0; i < hours.length; i++) {
    if (i > 0 && +hours[i][0] < +hours[i - 1][0]) break; // past midnight
    rest.push(hours[i]);
  }
  const light = rest.filter((h) => h[6]);
  // The longest unbroken stretch of daylight hours in the band, so "from 10 to 18" really holds.
  let best: Hour[] = [], run: Hour[] = [];
  for (const h of rest) {
    if (h[6] && h[1] >= RIDE_MIN && h[1] <= RIDE_MAX) run.push(h);
    else run = [];
    if (run.length > best.length) best = [...run];
  }
  const today = best.length
    ? { from: +best[0][0], to: +best[best.length - 1][0] + 1, peak: Math.max(...best.map((h) => h[1])) }
    : null;
  const todayPeak = !today && light.length ? Math.max(...light.map((h) => h[1])) : null;
  const t = days.find((d) => d[0] !== localTime.slice(5, 10));
  return { today, todayPeak, tomorrow: t ? { wind: t[1], dir: t[3], ride: t[5] } : null };
}
