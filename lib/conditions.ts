// Pure condition logic shared by server and client components. Text lives in lib/i18n.
import type { Compass, Day, Forecast, Hour, QualityKey, Spot, SpotView, Tide, TideEvent } from './types';

export const COMPASS: Compass[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const compassOf = (deg: number): Compass => COMPASS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

export const isFog = (c: number) => c === 45 || c === 48;
export const isStorm = (c: number) => c >= 95;
export const isRain = (c: number) => (c >= 51 && c <= 67) || (c >= 80 && c <= 82);

/** Wind range (knots) most riders can use, from big kites/wings to small kites. */
export const RIDEABLE = { min: 14, max: 35 } as const;
export const rideable = (w: number, g: number, c: number) => w >= RIDEABLE.min && g <= RIDEABLE.max + 10 && w <= RIDEABLE.max && !isStorm(c);

const angle = (a: number, b: number) => { const x = Math.abs((((a - b) % 360) + 360) % 360); return x > 180 ? 360 - x : x; };

export function dirFitOf(spot: Pick<Spot, 'dirs'>, deg: number): SpotView['dirFit'] {
  if (!spot.dirs.length) return 'unknown';
  const best = Math.min(...spot.dirs.map((c) => angle(deg, COMPASS.indexOf(c) * 45)));
  return best <= 25 ? 'good' : best <= 50 ? 'ok' : 'bad';
}

/** 0–60 points for the wind strength; the sweet spot for kites is 16–25 kn. */
function windPoints(w: number) {
  if (w < 8) return 0;
  if (w < 12) return ((w - 8) / 4) * 20;
  if (w < 16) return 20 + ((w - 12) / 4) * 25;
  if (w <= 25) return 60;
  if (w <= 32) return 60 - ((w - 25) / 7) * 20;
  if (w <= 40) return 40 - ((w - 32) / 8) * 30;
  return 0;
}

export function score(spot: Pick<Spot, 'dirs'>, w: number, g: number, deg: number, code: number, day: boolean) {
  let s = windPoints(w);
  const fit = dirFitOf(spot, deg);
  s += fit === 'good' ? 20 : fit === 'ok' ? 10 : fit === 'unknown' ? 12 : 0;
  const ratio = w > 0 ? g / w : 9;
  s += ratio <= 1.3 ? 10 : ratio <= 1.5 ? 6 : ratio <= 1.8 ? 2 : 0;
  s += isRain(code) ? 3 : isFog(code) ? 4 : 10;
  if (w < 10) s = Math.min(s, 20);
  if (ratio > 1.6) s = Math.min(s, 70); // very gusty is never epic
  if (isStorm(code)) s = Math.min(s, 10);
  if (!day) s *= 0.5; // nobody rides in the dark
  return Math.max(0, Math.min(100, Math.round(s)));
}

export function qualityOf(sc: number, w: number, g: number, code: number): QualityKey {
  if (isStorm(code) || w > 35 || g > 45) return 'storm';
  return sc >= 75 ? 'epic' : sc >= 55 ? 'good' : sc >= 35 ? 'fair' : 'poor';
}

/** Index of the current hour in the forecast arrays, or null when the snapshot is too old. */
export function hourIndex(f: Forecast, nowMs: number) {
  const startUtc = Date.parse(f.t0 + ':00Z') - f.off * 1000;
  const i = Math.floor((nowMs - startUtc) / 3_600_000);
  if (i < 0) return 0;
  return i < f.w.length ? i : null;
}

const localTime = (f: Forecast, nowMs: number) => new Date(nowMs + f.off * 1000).toISOString().slice(0, 16);
const hourLabel = (f: Forecast, i: number) => {
  const d = new Date(Date.parse(f.t0 + ':00Z') + i * 3_600_000).toISOString();
  return { date: d.slice(5, 10), hh: d.slice(11, 13), iso: d.slice(0, 16) };
};

export function tideFrom(f: Forecast, i: number): Tide | null {
  const sl = f.sl;
  if (!sl || sl[i] == null) return null;
  const now = sl[i]!;
  const nextH = sl[i + 1];
  const rising = nextH != null ? nextH > now : (sl[i - 1] ?? now) < now;
  const next: TideEvent[] = [];
  let lo = now, hi = now;
  for (let j = Math.max(1, i); j < Math.min(sl.length - 1, i + 30); j++) {
    const a = sl[j - 1], b = sl[j], c = sl[j + 1];
    if (a == null || b == null || c == null) continue;
    if (j < i + 25) { lo = Math.min(lo, b); hi = Math.max(hi, b); }
    if (j <= i) continue;
    if (b > a && b >= c) next.push({ k: 'high', time: hourLabel(f, j).iso.slice(11, 16), h: b });
    else if (b < a && b <= c) next.push({ k: 'low', time: hourLabel(f, j).iso.slice(11, 16), h: b });
    if (next.length >= 2) break;
  }
  const range = Math.round((hi - lo) * 100) / 100;
  // Under ~15 cm the model shows no real tide (enclosed seas, lagoons); hide it.
  if (range < 0.15) return null;
  return { now, rising, next, range };
}

/** Daylight summary of each local day from the current hour on (today + 3). After dark today has
 *  no daylight left (it would show 0 kn, "0 h with wind"), so the list starts tomorrow instead. */
function daysFrom(f: Forecast, i: number): Day[] {
  const by = new Map<string, number[]>();
  for (let j = i; j < f.w.length; j++) {
    const { date } = hourLabel(f, j);
    if (!by.has(date)) { if (by.size === 5) break; by.set(date, []); }
    if (f.dy[j]) by.get(date)!.push(j);
  }
  const list = [...by.entries()];
  if (list.length > 1 && !list[0][1].length) list.shift();
  // The last day is often cut short by the end of the data; only keep it when it has daylight.
  return list.slice(0, 4).filter(([, hs], k) => k === 0 || hs.length).map(([date, hs]) => {
    if (!hs.length) return [date, 0, 0, 0, 0, 0] as Day;
    const mean = hs.reduce((s, j) => s + f.w[j], 0) / hs.length;
    const top = hs.reduce((m, j) => (f.w[j] > f.w[m] ? j : m), hs[0]);
    const gust = Math.max(...hs.map((j) => f.g[j]));
    const worst = Math.max(...hs.map((j) => f.c[j]));
    const ride = hs.filter((j) => rideable(f.w[j], f.g[j], f.c[j])).length;
    return [date, Math.round(mean), Math.round(gust), f.d[top], worst, ride] as Day;
  });
}

export function derive(spot: Spot, f: Forecast, nowMs: number): SpotView | null {
  const i = hourIndex(f, nowMs);
  if (i == null) return null;
  const w = f.w[i], g = f.g[i], d = f.d[i], c = f.c[i], day = Boolean(f.dy[i]);
  const time = localTime(f, nowMs);
  const sc = score(spot, w, g, d, c, day);
  let fcstHours = 0, peak = 0;
  for (let j = i; j < Math.min(f.w.length, i + 72); j++) {
    if (!f.dy[j]) continue;
    if (rideable(f.w[j], f.g[j], f.c[j])) fcstHours++;
    peak = Math.max(peak, f.w[j]);
  }
  return {
    ...spot,
    time, wind: w, windLo: f.wl?.[i], windHi: f.wh?.[i], gust: g, dir: d, code: c, temp: f.tp[i], isDay: day,
    wave: f.wv?.[i] ?? null, period: f.wp?.[i] ?? null, waveDir: f.wd?.[i] ?? null, sst: f.sst,
    tide: tideFrom(f, i),
    dirFit: dirFitOf(spot, d),
    inSeason: spot.season.includes(+time.slice(5, 7)),
    fcstHours, peak: Math.round(peak),
    days: daysFrom(f, i),
    score: sc, q: qualityOf(sc, w, g, c),
  };
}

/** Next `n` hours for the spot page. */
export function hoursFrom(f: Forecast, nowMs: number, n = 48): Hour[] {
  const i = hourIndex(f, nowMs) ?? 0;
  const out: Hour[] = [];
  for (let j = i; j < Math.min(f.w.length, i + n); j++) {
    out.push([hourLabel(f, j).hh, f.w[j], f.g[j], f.d[j], f.c[j], f.tp[j], f.dy[j], f.wv?.[j] ?? null, f.sl?.[j] ?? null, f.p?.[j] ?? null, f.pp?.[j] ?? null, f.wd?.[j] ?? null]);
  }
  return out;
}

/** Kite size for a rider of `kg` at `kn` knots (the usual rule of thumb: kg × 2.2 ÷ kn). */
export const kiteSize = (kn: number, kg = 75) => (kn < 8 ? null : Math.max(5, Math.min(17, Math.round((kg * 2.2) / kn))));

export const best = (list: SpotView[], n: number) =>
  list.filter((r) => r.isDay && r.q !== 'storm').sort((a, b) => b.score - a.score || b.wind - a.wind).slice(0, n);

export type SortKey = 'fame' | 'score' | 'wind' | 'fcst' | 'warm' | 'name';
export const sorter = (s: SortKey, localeTag = 'en') => (a: SpotView, b: SpotView) =>
  s === 'fame' ? a.rank - b.rank
  : s === 'score' ? b.score - a.score || b.wind - a.wind
  : s === 'wind' ? b.wind - a.wind
  : s === 'fcst' ? b.fcstHours - a.fcstHours || b.peak - a.peak
  : s === 'warm' ? (b.sst ?? b.temp) - (a.sst ?? a.temp)
  : a.name.localeCompare(b.name, localeTag);

export const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
