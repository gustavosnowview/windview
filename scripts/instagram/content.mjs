// What the Instagram robot posts: picks spots from the forecast snapshot (the same data and wind
// logic as the site) and writes the bilingual captions (English first, Portuguese below).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { derive } from '../../lib/conditions.ts';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const SB_URL = (process.env.SUPABASE_URL || 'https://sgucsmncjevvtesnvolc.supabase.co').replace(/\/$/, '');
// Reading the snapshot only needs the public (publishable) key; the secret key also works.
const SB_READ_KEY = process.env.SUPABASE_SECRET_KEY || 'sb_publishable_ds_zOvK4AtvDBiSLKKXwHA_cT7uySt_';
export const SITE = 'windview.vercel.app';
export const TZ = 'America/Sao_Paulo';

export async function loadData() {
  const spots = JSON.parse(await readFile(path.join(ROOT, 'data/spots.json'), 'utf8'));
  const headers = { apikey: SB_READ_KEY };
  if (SB_READ_KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${SB_READ_KEY}`;
  const res = await fetch(`${SB_URL}/rest/v1/forecast_snapshot?id=eq.1&select=forecast`, { headers });
  if (!res.ok) throw new Error(`Supabase read ${res.status}: ${(await res.text()).slice(0, 160)}`);
  const forecast = (await res.json())[0]?.forecast;
  if (!forecast) throw new Error('forecast snapshot is empty');
  return { spots, forecast };
}

const COUNTRY_EN = { US: 'USA' };
const pick = (s, extra) => ({ id: s.id, name: s.name, cc: s.cc, country: COUNTRY_EN[s.cc] || s.country, area: s.area, rank: s.rank, ...extra });

/** Local date (YYYY-MM-DD) of the hour j of a spot forecast (t0 is local time at the spot). */
const hourDate = (f, j) => new Date(new Date(f.t0 + ':00Z').getTime() + j * 3600e3).toISOString().slice(0, 16);

/** Windiest spots in daylight right now, one per country. */
export function worldNow({ spots, forecast }, n = 4, now = Date.now()) {
  const rows = [];
  for (const s of spots) {
    const f = forecast[s.id];
    const v = f && derive(s, f, now);
    if (v && v.isDay && v.q !== 'storm' && v.wind <= 35) rows.push(pick(s, { wind: Math.round(v.wind), gust: Math.round(v.gust), dir: v.dir, time: v.time }));
  }
  rows.sort((a, b) => b.wind - a.wind || a.rank - b.rank);
  const seen = new Set(), out = [];
  for (const r of rows) { if (seen.has(r.cc)) continue; seen.add(r.cc); out.push(r); if (out.length === n) break; }
  return out;
}

/** Daylight peak of one local date for one spot: { wind, gust, dir, time, ride } or null. */
function dayPeak(f, date) {
  let best = null, ride = 0;
  for (let j = 0; j < f.w.length; j++) {
    const t = hourDate(f, j);
    if (t.slice(0, 10) !== date || !f.dy[j]) continue;
    if (f.c[j] >= 95) return null; // thunderstorm that day: leave the spot out
    if (f.w[j] >= 14 && f.w[j] <= 35) ride++;
    if (best == null || f.w[j] > f.w[best]) best = j;
  }
  return best == null ? null : { wind: Math.round(f.w[best]), gust: Math.round(f.g[best]), dir: f.d[best], time: hourDate(f, best), ride };
}

/** Local date at a spot right now. */
const todayAt = (f, now) => new Date(now + (f.off || 0) * 1000).toISOString().slice(0, 10);

/** Brazilian spots with the strongest daylight peak today. */
export function brazilToday({ spots, forecast }, n = 3, now = Date.now()) {
  const rows = [];
  for (const s of spots) {
    const f = forecast[s.id];
    if (s.cc !== 'BR' || !f) continue;
    const p = dayPeak(f, todayAt(f, now));
    if (p && p.wind <= 35) rows.push(pick(s, { ...p, country: s.area, peak: true }));
  }
  return rows.sort((a, b) => b.wind - a.wind || a.rank - b.rank).slice(0, n);
}

/** Top spots for a weekend (two local dates), Brazil and the world (one per country). */
export function weekend({ spots, forecast }, sat, sun) {
  const rows = [];
  for (const s of spots) {
    const f = forecast[s.id];
    if (!f) continue;
    const a = dayPeak(f, sat), b = dayPeak(f, sun);
    if (!a || !b || a.ride + b.ride < 6) continue;
    rows.push(pick(s, { sat: a, sun: b, score: a.ride + b.ride + (a.wind + b.wind) / 10 }));
  }
  rows.sort((x, y) => y.score - x.score || x.rank - y.rank);
  const brazil = rows.filter((r) => r.cc === 'BR').slice(0, 5).map((r) => ({ ...r, country: r.area }));
  const seen = new Set(), world = [];
  for (const r of rows) { if (seen.has(r.cc)) continue; seen.add(r.cc); world.push(r); if (world.length === 5) break; }
  return { brazil, world };
}

// ---- Dates (Brazil time drives the schedule and the labels)
export function brDate(now = Date.now()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' })
    .formatToParts(new Date(now)).map((x) => [x.type, x.value]));
  return { iso: `${p.year}-${p.month}-${p.day}`, weekday: p.weekday };
}
export const addDays = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
/** Next Saturday and Sunday from a Brazil date (this weekend when run Monday to Friday). */
export function nextWeekend(iso) {
  const dow = new Date(iso + 'T12:00:00Z').getUTCDay(); // 0 Sunday … 6 Saturday
  const sat = addDays(iso, dow === 0 ? 6 : 6 - dow);
  return { sat, sun: addDays(sat, 1) };
}
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const d = (iso) => new Date(iso + 'T12:00:00Z');
/** "FRI DEC 4" */
export const label = (iso) => `${DOW[d(iso).getUTCDay()]} ${MON[d(iso).getUTCMonth()]} ${d(iso).getUTCDate()}`;
/** "Friday, Dec 4" and "sexta (4/12)" for captions */
const DOW_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DOW_PT = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const longEn = (iso) => `${DOW_EN[d(iso).getUTCDay()]}, ${MON[d(iso).getUTCMonth()][0]}${MON[d(iso).getUTCMonth()].slice(1).toLowerCase()} ${d(iso).getUTCDate()}`;
export const longPt = (iso) => `${DOW_PT[d(iso).getUTCDay()]} (${d(iso).getUTCDate()}/${d(iso).getUTCMonth() + 1})`;

// ---- Captions
const short = (name) => name.replace(/ \(.*\)$/, '').replace(' – ', ' · ');
const UF = { 'Rio Grande do Norte': 'RN', 'Ceará': 'CE', 'Maranhão': 'MA', 'Piauí': 'PI', 'Bahia': 'BA', 'Pernambuco': 'PE', 'Paraíba': 'PB', 'Alagoas': 'AL', 'Sergipe': 'SE', 'Santa Catarina': 'SC', 'Rio Grande do Sul': 'RS', 'Rio de Janeiro': 'RJ', 'São Paulo': 'SP', 'Paraná': 'PR', 'Espírito Santo': 'ES', 'Pará': 'PA' };
const tag = (s) => '#' + s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const hhmm = (t) => t.slice(11, 16);

export function reelCaption(world, brazil, today) {
  const w = world.map((r, i) => `${i + 1}. ${short(r.name)}, ${r.country}: ${r.wind} kn`).join('\n');
  const b = brazil.map((r, i) => `${i + 1}. ${short(r.name)} (${UF[r.area] || r.area}): ${r.wind} kn at ${hhmm(r.time)}`).join('\n');
  const bPt = brazil.map((r) => `${short(r.name)} ${r.wind} nós às ${hhmm(r.time)}`).join(', ');
  const tags = ['#kitesurf', '#kiteboarding', '#windsurf', '#wingfoil', '#windforecast', '#kitesurfbrasil', ...brazil.map((r) => tag(short(r.name))), ...world.slice(0, 3).map((r) => tag(r.country))];
  return `Windiest spots right now 💨
${w}

🇧🇷 Brazil, today's peak wind:
${b}

Live forecast, ${longEn(today)}. Hour by hour for 277 spots 👉 Link in bio

🇧🇷 Os spots com mais vento agora no mundo e o pico de vento de hoje no Brasil: ${bPt}. Previsão hora a hora no link da bio.

${[...new Set(tags)].join(' ')}`;
}

export function weekendCaption({ brazil, world }, sat, sun, today) {
  const line = (r, i) => `${i + 1}. ${short(r.name)}${r.cc === 'BR' ? ` (${UF[r.area] || r.area})` : `, ${r.country}`}: ${r.sat.wind} / ${r.sun.wind} kn`;
  const ds = `Saturday (${d(sat).getUTCDate()}) and Sunday (${d(sun).getUTCDate()})`;
  const tags = ['#kitesurf', '#kiteboarding', '#kitesurfbrasil', '#windsurf', '#wingfoil', '#kitetrip', ...brazil.slice(0, 3).map((r) => tag(short(r.name))), ...world.slice(0, 3).map((r) => tag(r.country))];
  return `Windy weekend 💨 Brazil and the world
Daytime peak wind for ${ds}:

🇧🇷 Brazil
${brazil.map(line).join('\n')}

🌍 World
${world.map(line).join('\n')}

Forecast from ${longEn(today)}. Forecasts change, so check hour by hour before you go. 👉 Link in bio
Where are you riding this weekend? 👇

🇧🇷 Fim de semana de vento: os spots com mais vento previsto para sábado e domingo no Brasil e no mundo (pico de vento durante o dia). Previsão de ${longPt(today)}, confira hora a hora no site antes de sair. Onde você vai velejar? 👇

${[...new Set(tags)].join(' ')}`;
}
