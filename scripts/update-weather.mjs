#!/usr/bin/env node
// Fetches the hourly forecast for every spot (wind from Open-Meteo, waves and tide from the
// Open-Meteo Marine API) and stores the snapshot the site reads, so pages never wait on an API.
//
// Where it is stored:
//   - Supabase table forecast_snapshot, when SUPABASE_URL and SUPABASE_SECRET_KEY are set
//     (production: the GitHub Action in .github/workflows/weather.yml runs this every 3 h);
//   - otherwise data/forecast.json (local development without Supabase).
//
//   npm run weather          one update
//   npm run weather:watch    update now and then every WEATHER_REFRESH_MINUTES (default 180)
//
// Wind is a blend of several global models (see MODELS): one model alone was often far off at
// some coasts (e.g. 16 kn forecast at Preá on a 20–22 kn afternoon, while other models had it right).
// We keep the median, the spread between models (wl/wh) and a weather icon that only shows rain
// when most models really rain (one model drizzling 0.1 mm under a clear sky is not "drizzle").
//
// Free Open-Meteo: 600 calls per minute and 10,000 per day, non-commercial use only. Counting the
// worst case (each model = one call per spot), a run costs ~277 × 4 + the marine data, so the
// GitHub Action runs 4 times a day (models themselves update 4 times a day). Batches are spaced
// out; spots whose batch fails keep their previous forecast so a bad run never empties the site.
import { readFile, writeFile, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SPOTS_FILE = path.join(ROOT, 'data/spots.json');
const WEIGHTS_FILE = path.join(ROOT, 'data/model-weights.json');
const OUT_FILE = path.join(ROOT, 'data/forecast.json');

// WindView's production project; only the secret key (to write) has to come from the environment.
const SB_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://sgucsmncjevvtesnvolc.supabase.co').replace(/\/$/, '');
const SB_SECRET = process.env.SUPABASE_SECRET_KEY || '';
const USE_SUPABASE = Boolean(SB_URL && SB_SECRET);

function sbHeaders(extra = {}) {
  // New-style secret keys (sb_secret_…) go only in `apikey`; legacy service_role JWTs also as Bearer.
  const h = { apikey: SB_SECRET, 'Content-Type': 'application/json', ...extra };
  if (SB_SECRET.startsWith('eyJ')) h.Authorization = `Bearer ${SB_SECRET}`;
  return h;
}

async function loadPrevious() {
  if (USE_SUPABASE) {
    const res = await fetch(`${SB_URL}/rest/v1/forecast_snapshot?id=eq.1&select=forecast`, { headers: sbHeaders() });
    if (!res.ok) throw new Error(`Supabase leitura ${res.status}: ${(await res.text()).slice(0, 160)}`);
    return (await res.json())[0]?.forecast || {};
  }
  try { return JSON.parse(await readFile(OUT_FILE, 'utf8')).forecast || {}; } catch { return {}; }
}

async function save(out) {
  if (USE_SUPABASE) {
    const row = { id: 1, fetched_at: out.fetchedAt, fresh: out.fresh, total: out.total, forecast: out.forecast };
    const res = await fetch(`${SB_URL}/rest/v1/forecast_snapshot?on_conflict=id`, {
      method: 'POST',
      headers: sbHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify(row),
    });
    if (!res.ok) throw new Error(`Supabase gravação ${res.status}: ${(await res.text()).slice(0, 160)}`);
    return 'Supabase';
  }
  const tmp = OUT_FILE + '.tmp';
  await writeFile(tmp, JSON.stringify(out));
  await rename(tmp, OUT_FILE);
  return 'data/forecast.json';
}

const API_KEY = process.env.OPEN_METEO_API_KEY || '';
const WIND_URL = API_KEY ? 'https://customer-api.open-meteo.com/v1/forecast' : 'https://api.open-meteo.com/v1/forecast';
const MARINE_URL = API_KEY ? 'https://customer-marine-api.open-meteo.com/v1/marine' : 'https://marine-api.open-meteo.com/v1/marine';
const BATCH = 40;
const GAP_MS = API_KEY ? 500 : 35000;
const REFRESH_MIN = Math.max(5, Number(process.env.WEATHER_REFRESH_MINUTES) || 180);
// Keep from one hour before now to ~4 days ahead: enough for four full day cards even at night
// (when the cards start tomorrow) and to show the right hour until the next run.
const KEEP_BEFORE = 1;
const KEEP_HOURS = 104;
const WIND_HOURLY = 'wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,temperature_2m,is_day,precipitation,cloud_cover';
// Global models with their regional high-resolution versions where they exist ("seamless").
// Four models keep a run within the free daily quota with room to spare (six hit the limit on a busy day).
// UK Met Office and Météo-France were the closest at Preá; ECMWF and GFS (with HRRR in the US) cover the rest.
const MODELS = ['ecmwf_ifs025', 'gfs_seamless', 'ukmo_seamless', 'meteofrance_seamless'];
const RAIN_MM = 0.2; // below this in an hour, the sky decides the icon, not a trace of model rain
const MARINE_HOURLY = 'wave_height,wave_period,wave_direction,sea_level_height_msl';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const r0 = (n) => Math.round(Number(n) || 0);
const nr = (n, k = 10) => (n == null || Number.isNaN(Number(n)) ? null : Math.round(Number(n) * k) / k);
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

async function getJson(base, params) {
  const q = new URLSearchParams(params);
  if (API_KEY) q.set('apikey', API_KEY);
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(`${base}?${q}`);
    if (res.ok) { const j = await res.json(); return Array.isArray(j) ? j : [j]; }
    const body = await res.text();
    if (res.status === 429 && /daily/i.test(body)) throw new Error('limite diário do Open-Meteo atingido');
    if (res.status !== 429 && res.status < 500) throw new Error(`Open-Meteo ${res.status}: ${body.slice(0, 120)}`);
    const wait = res.status === 429 ? 65000 : 5000 * attempt;
    log(`  lote recusado (${res.status}), tentando de novo em ${wait / 1000}s`);
    await sleep(wait);
  }
  throw new Error('Open-Meteo não respondeu depois de 4 tentativas');
}

const coords = (chunk) => ({ latitude: chunk.map((s) => s.lat).join(','), longitude: chunk.map((s) => s.lon).join(',') });

const median = (a) => {
  const s = a.filter((v) => v != null).sort((x, y) => x - y);
  if (!s.length) return null;
  const k = s.length >> 1;
  return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
};

/** WMO code from the models together: rain only if most models rain, else clouds from the median cover. */
function blendCode(codes, rains, clouds) {
  const n = rains.filter((v) => v != null).length;
  if (!n) return codes.find((v) => v != null) ?? 0;
  const wet = codes.filter((c, i) => c != null && rains[i] != null && rains[i] >= RAIN_MM);
  if (codes.filter((c) => c >= 95).length * 2 >= n) return 95;
  if (wet.length * 2 >= n) return Math.round(median(wet.map((c) => (c >= 51 ? c : 61))));
  const cc = median(clouds);
  if (cc == null) return 1;
  return cc < 15 ? 0 : cc < 45 ? 1 : cc < 80 ? 2 : 3;
}

// Where a station within 5 km showed some models follow the wind better than others, the wind speed is a
// weighted mean of the models instead of the median (data/model-weights.json, made by
// scripts/verify/verify-models.mjs; see docs/verificacao-modelos.md). Every other spot keeps the median.
const WEIGHT_KEYS = { ecmwf_ifs025: 'ecmwf', gfs_seamless: 'gfs', ukmo_seamless: 'ukmo', meteofrance_seamless: 'mf' };
async function loadWeights() {
  try { return JSON.parse(await readFile(WEIGHTS_FILE, 'utf8')).spots || {}; } catch { return {}; }
}

/** Weighted mean of the models that have a value this hour; the median when fewer than two do. */
function weightedSpeed(values, weights) {
  let a = 0, b = 0, n = 0;
  values.forEach((v, k) => { if (v != null && weights[k] > 0) { a += weights[k] * v; b += weights[k]; n++; } });
  return n >= 2 ? a / b : median(values);
}

/** The API answers one set of hourly arrays per model (wind_speed_10m_gfs_seamless…); merge them. */
function blend(x, spotWeights) {
  const h = x.hourly;
  const per = (v) => MODELS.map((m) => h[`${v}_${m}`]).filter(Boolean);
  // Weights in the same order as the speed arrays (models missing from this answer are left out of both).
  const wts = spotWeights && MODELS.filter((m) => h[`wind_speed_10m_${m}`]).map((m) => spotWeights[WEIGHT_KEYS[m]] ?? 0);
  const W = per('wind_speed_10m'), G = per('wind_gusts_10m'), D = MODELS.map((m) => [h[`wind_speed_10m_${m}`], h[`wind_direction_10m_${m}`]]);
  const C = MODELS.map((m) => h[`weather_code_${m}`]), R = MODELS.map((m) => h[`precipitation_${m}`]), CC = per('cloud_cover');
  const T = per('temperature_2m'), DY = per('is_day');
  const at = (arrs, i) => arrs.map((a) => a?.[i] ?? null);
  const out = { w: [], g: [], wl: [], wh: [], d: [], c: [], tp: [], dy: [], p: [], pp: [] };
  for (let i = 0; i < h.time.length; i++) {
    const ws = at(W, i).filter((v) => v != null).sort((a, b) => a - b);
    const w = wts ? weightedSpeed(at(W, i), wts) : median(ws);
    out.w.push(w);
    // Spread between the models (dropping the single most extreme one each side only with 5 or more).
    const trim = ws.length >= 5 ? 1 : 0;
    out.wl.push(ws.length ? ws[trim] : null);
    out.wh.push(ws.length ? ws[ws.length - 1 - trim] : null);
    const g = median(at(G, i));
    out.g.push(wts && g != null && w != null ? Math.max(g, w) : g); // a gust never below the wind it gusts over
    let u = 0, v = 0;
    for (const [sp, dir] of D) {
      if (sp?.[i] == null || dir?.[i] == null) continue;
      const r = (dir[i] * Math.PI) / 180, k = Math.max(sp[i], 0.5);
      u += k * Math.sin(r); v += k * Math.cos(r);
    }
    out.d.push(u || v ? ((Math.atan2(u, v) * 180) / Math.PI + 360) % 360 : null);
    const rains = at(R, i);
    out.c.push(blendCode(at(C, i), rains, at(CC, i)));
    out.tp.push(median(at(T, i)));
    out.dy.push(at(DY, i).find((x2) => x2 != null) ?? 0);
    out.p.push(median(rains));
    // "Chance of rain" = share of the models that rain this hour.
    const known = rains.filter((r) => r != null);
    out.pp.push(known.length ? (100 * known.filter((r) => r >= RAIN_MM).length) / known.length : null);
  }
  return out;
}

function toForecast(x, m, spotWeights) {
  const h = x.hourly;
  const b = blend(x, spotWeights);
  // The current local hour at the spot, from the API's own clock.
  const nowLocal = new Date(Date.now() + x.utc_offset_seconds * 1000).toISOString().slice(0, 13) + ':00';
  let start = h.time.indexOf(nowLocal);
  if (start < 0) start = 0;
  start = Math.max(0, start - KEEP_BEFORE);
  const end = Math.min(h.time.length, start + KEEP_HOURS);
  const pick = (arr, f) => arr.slice(start, end).map(f);

  let wv = null, wp = null, wd = null, sl = null, sst = null;
  if (m?.hourly) {
    const mi = m.hourly.time.indexOf(h.time[start]);
    if (mi >= 0) {
      const slice = (arr, k) => (arr ? arr.slice(mi, mi + (end - start)).map((v) => nr(v, k)) : null);
      wv = slice(m.hourly.wave_height, 10);
      wp = slice(m.hourly.wave_period, 1);
      wd = slice(m.hourly.wave_direction, 1);
      sl = slice(m.hourly.sea_level_height_msl, 100);
      if ([wv, wp, sl].every((a) => !a || a.every((v) => v == null))) wv = wp = wd = sl = null;
    }
    sst = nr(m.current?.sea_surface_temperature, 10);
  }
  return {
    t0: h.time[start], off: x.utc_offset_seconds, elev: r0(x.elevation),
    w: pick(b.w, r0), g: pick(b.g, r0), wl: pick(b.wl, r0), wh: pick(b.wh, r0), d: pick(b.d, r0),
    c: pick(b.c, r0), tp: pick(b.tp, r0), dy: pick(b.dy, r0),
    p: pick(b.p, (v) => Math.round((Number(v) || 0) * 10) / 10), pp: pick(b.pp, (v) => (v == null ? null : Math.round(v / 10) * 10)),
    wv, wp, wd, sl, sst,
  };
}

async function updateOnce() {
  // WEATHER_ONLY=prea,jericoacoara limits a local test run to those spots.
  const only = (process.env.WEATHER_ONLY || '').split(',').filter(Boolean);
  const spots = JSON.parse(await readFile(SPOTS_FILE, 'utf8')).filter((s) => !only.length || only.includes(s.id));
  const previous = await loadPrevious();
  const weights = await loadWeights();
  const forecast = {};
  let fresh = 0;
  log(`atualizando a previsão de ${spots.length} spots em lotes de ${BATCH} (${spots.filter((s) => weights[s.id]).length} com pesos por modelo)`);
  const batches = Math.ceil(spots.length / BATCH);
  for (let b = 0; b < spots.length; b += BATCH) {
    if (b > 0) await sleep(GAP_MS);
    const chunk = spots.slice(b, b + BATCH);
    const n = b / BATCH + 1;
    try {
      const wind = await getJson(WIND_URL, {
        ...coords(chunk), hourly: WIND_HOURLY, models: MODELS.join(','), wind_speed_unit: 'kn', forecast_days: '5', timezone: 'auto',
      });
      // Marine data only for spots at the sea; lakes and rivers have no waves or tide in the model.
      const sea = chunk.filter((s) => s.water === 'ocean' || s.water === 'lagoon');
      let marine = [];
      if (sea.length) {
        await sleep(API_KEY ? 200 : 4000);
        try {
          marine = await getJson(MARINE_URL, {
            ...coords(sea), hourly: MARINE_HOURLY, current: 'sea_surface_temperature', forecast_days: '5', timezone: 'auto',
          });
        } catch (err) {
          log(`  lote ${n}: dados do mar falharam (${err.message}); seguindo só com o vento`);
        }
      }
      const marineById = new Map(sea.map((s, i) => [s.id, marine[i]]));
      chunk.forEach((s, i) => {
        if (wind[i]?.hourly) { forecast[s.id] = toForecast(wind[i], marineById.get(s.id), weights[s.id]); fresh++; }
        else if (previous[s.id]) forecast[s.id] = previous[s.id];
      });
      log(`  lote ${n}/${batches} ok`);
    } catch (err) {
      log(`  lote ${n} falhou: ${err.message}; mantendo os valores anteriores`);
      chunk.forEach((s) => { if (previous[s.id]) forecast[s.id] = previous[s.id]; });
    }
  }
  if (!fresh) throw new Error('nenhum spot atualizado; previsão mantida como estava');

  const out = { fetchedAt: new Date().toISOString(), fresh, total: spots.length, forecast };
  const where = await save(out);
  log(`pronto: ${fresh}/${spots.length} spots com previsão nova, gravado em ${where}`);
}

const watch = process.argv.includes('--watch');
do {
  try { await updateOnce(); } catch (err) { log('erro:', err.message); if (!watch) process.exitCode = 1; }
  if (watch) { log(`próxima atualização em ${REFRESH_MIN} min`); await sleep(REFRESH_MIN * 60000); }
} while (watch);
