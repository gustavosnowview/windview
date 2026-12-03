// The panel on cards and spot pages: background colored by wind strength (WIND_SCALE), long wind
// lines moving where the wind blows, a dial with the knots and an arrow, and a small weather icon.
import { isFog, isRain, isStorm } from './conditions';
import type { SpotView } from './types';

/**
 * Wind scale in knots. One color per band so a glance tells the story; the same colors are used
 * in the hourly table, the daily forecast and the legend.
 */
export const WIND_SCALE = [
  { from: 0, key: 'calm', color: '#6B7C8F' },
  { from: 8, key: 'light', color: '#2F80C8' },
  { from: 12, key: 'moderate', color: '#139C9A' },
  { from: 16, key: 'good', color: '#1F9D55' },
  { from: 22, key: 'strong', color: '#C98B00' },
  { from: 28, key: 'veryStrong', color: '#DC5F23' },
  { from: 35, key: 'extreme', color: '#C0284A' },
] as const;
export type WindBand = (typeof WIND_SCALE)[number]['key'];

export function windBand(kn: number) {
  let b: (typeof WIND_SCALE)[number] = WIND_SCALE[0];
  for (const s of WIND_SCALE) if (kn >= s.from) b = s;
  return b;
}
export const windColor = (kn: number) => windBand(kn).color;

export type Mood = 'storm' | 'rain' | 'fog' | 'night' | 'sun' | 'cloud';
export function moodOf(r: Pick<SpotView, 'code' | 'isDay'>): Mood {
  if (isStorm(r.code)) return 'storm';
  if (isRain(r.code)) return 'rain';
  if (isFog(r.code)) return 'fog';
  if (!r.isDay) return 'night';
  if (r.code <= 1) return 'sun';
  return 'cloud';
}

/** Seconds for one sweep of the wind lines: faster wind, faster lines. */
export const streakSpeed = (kn: number) => Math.max(0.9, Math.min(7, 30 / Math.max(kn, 3)));
