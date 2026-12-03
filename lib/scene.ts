// The illustrated panel on cards and spot pages: sea colored by wind strength, an arrow showing
// where the wind blows, and the current weather drawn over it in CSS.
import { isFog, isRain, isStorm } from './conditions';
import type { SpotView } from './types';

/** Wind scale (knots → color), light wind cool, sweet spot green, too much red. */
const SCALE: [number, string][] = [
  [0, '#5D7389'], [8, '#2F7FA8'], [12, '#1B9A9A'], [16, '#1E9E5A'], [22, '#7BA428'], [27, '#D69A1C'], [32, '#D9622B'], [38, '#B8283F'],
];
export function windColor(kn: number) {
  let c = SCALE[0][1];
  for (const [k, col] of SCALE) if (kn >= k) c = col;
  return c;
}

export type Mood = 'storm' | 'rain' | 'fog' | 'night' | 'sun' | 'cloud';
export function moodOf(r: Pick<SpotView, 'code' | 'isDay'>): Mood {
  if (isStorm(r.code)) return 'storm';
  if (isRain(r.code)) return 'rain';
  if (isFog(r.code)) return 'fog';
  if (!r.isDay) return 'night';
  if (r.code <= 1) return 'sun';
  return 'cloud';
}

/** Seconds for one sweep of the wind streaks: faster wind, faster streaks. */
export const streakSpeed = (kn: number) => Math.max(0.7, Math.min(6, 24 / Math.max(kn, 3)));
