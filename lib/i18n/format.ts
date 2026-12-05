// Language-aware formatting. Country and month names come from the browser/server Intl data,
// so they never need manual translation.
import { getDict } from './dict';
import { LOCALE_TAG, type Locale } from './locales';
import { compassOf, isFog, isRain, isStorm } from '../conditions';
import type { Spot, SpotView } from '../types';

const regionNames = new Map<Locale, Intl.DisplayNames>();
export function countryName(lang: Locale, r: Pick<Spot, 'cc' | 'country'>): string {
  let dn = regionNames.get(lang);
  if (!dn) { dn = new Intl.DisplayNames([LOCALE_TAG[lang]], { type: 'region' }); regionNames.set(lang, dn); }
  try { return dn.of(r.cc.toUpperCase()) || r.country; } catch { return r.country; }
}
export const place = (lang: Locale, r: Pick<Spot, 'cc' | 'country' | 'area'>) =>
  r.area ? `${countryName(lang, r)} · ${r.area}` : countryName(lang, r);

export const num = (lang: Locale, n: number, digits = 0) =>
  n.toLocaleString(LOCALE_TAG[lang], { maximumFractionDigits: digits, minimumFractionDigits: digits });
export const deg = (n: number) => Math.round(n) + '°';
export const kn = (lang: Locale, n: number) => `${Math.round(n)} ${getDict(lang).common.kn}`;
export const metres = (lang: Locale, n: number) => `${num(lang, n, 1)} m`;
export const dirName = (lang: Locale, d: number) => getDict(lang).compass[compassOf(d)];

const monthFmt = new Map<Locale, Intl.DateTimeFormat>();
function month(lang: Locale, m: number) {
  let f = monthFmt.get(lang);
  if (!f) { f = new Intl.DateTimeFormat(LOCALE_TAG[lang], { month: 'short', timeZone: 'UTC' }); monthFmt.set(lang, f); }
  return f.format(new Date(Date.UTC(2026, m - 1, 15))).replace('.', '');
}
/** "jul–jan", "Jul–Jan", "7月–1月"… The list is in order and may wrap past December. */
export function seasonLabel(lang: Locale, months: number[]) {
  if (!months.length) return '—';
  if (months.length === 12) return `${month(lang, 1)}–${month(lang, 12)}`;
  return `${month(lang, months[0])}–${month(lang, months[months.length - 1])}`;
}

/** Weekday for a MM-DD day relative to the spot's local date; index 0 is today. */
export function dayName(lang: Locale, mmdd: string, i: number, localTime: string) {
  if (i === 0 && mmdd === localTime.slice(5, 10)) return getDict(lang).detail.today;
  const y = +localTime.slice(0, 4), m = +mmdd.slice(0, 2), sm = +localTime.slice(5, 7);
  const yr = sm === 12 && m === 1 ? y + 1 : y;
  return new Date(Date.UTC(yr, m - 1, +mmdd.slice(3, 5), 12)).toLocaleDateString(LOCALE_TAG[lang], { weekday: 'short', timeZone: 'UTC' }).replace('.', '');
}

export const qualityLabel = (lang: Locale, r: Pick<SpotView, 'q'>) => getDict(lang).quality[r.q];

export function explain(lang: Locale, r: SpotView) {
  const t = getDict(lang).explain;
  const bits: string[] = [];
  if (!r.isDay) bits.push(t.night);
  if (isStorm(r.code) || r.wind > 35) bits.push(t.storm);
  else if (r.wind < 10) bits.push(t.calm);
  else if (r.wind < 15) bits.push(t.light(kn(lang, r.wind)));
  else if (r.wind <= 27) bits.push(t.ideal(kn(lang, r.wind)));
  else bits.push(t.strong(kn(lang, r.wind)));
  if (r.wind >= 10 && r.gust / Math.max(r.wind, 1) > 1.5) bits.push(t.gusty);
  if (r.wind >= 10 && r.dirFit === 'good') bits.push(t.dirGood);
  if (r.wind >= 10 && r.dirFit === 'bad') bits.push(t.dirBad);
  if (isRain(r.code)) bits.push(t.rain);
  if (isFog(r.code)) bits.push(t.fog);
  if (!r.inSeason) bits.push(t.offSeason(seasonLabel(lang, r.season)));
  if (r.fcstHours > 0) bits.push(t.fcst(r.fcstHours));
  return bits.join(' ');
}
