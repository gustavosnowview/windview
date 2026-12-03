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
// Free Open-Meteo: ~600 location-calls per minute and ~10,000 per day, non-commercial use only.
// Each spot costs one call for wind and, at the sea, one for the marine data. Batches are spaced
// out; spots whose batch fails keep their previous forecast so a bad run never empties the site.
import { readFile, writeFile, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SPOTS_FILE = path.join(ROOT, 'data/spots.json');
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
const BATCH = 100;
const GAP_MS = API_KEY ? 500 : 15000;
const REFRESH_MIN = Math.max(5, Number(process.env.WEATHER_REFRESH_MINUTES) || 180);
// Keep from one hour before now to ~3 days ahead (enough to show the right hour until the next run).
const KEEP_BEFORE = 1;
const KEEP_HOURS = 80;
const WIND_HOURLY = 'wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,temperature_2m,is_day,precipitation,precipitation_probability';
const MARINE_HOURLY = 'wave_height,wave_period,sea_level_height_msl';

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

function toForecast(x, m) {
  const h = x.hourly;
  // The current local hour at the spot, from the API's own clock.
  const nowLocal = new Date(Date.now() + x.utc_offset_seconds * 1000).toISOString().slice(0, 13) + ':00';
  let start = h.time.indexOf(nowLocal);
  if (start < 0) start = 0;
  start = Math.max(0, start - KEEP_BEFORE);
  const end = Math.min(h.time.length, start + KEEP_HOURS);
  const pick = (arr, f) => arr.slice(start, end).map(f);

  let wv = null, wp = null, sl = null, sst = null;
  if (m?.hourly) {
    const mi = m.hourly.time.indexOf(h.time[start]);
    if (mi >= 0) {
      const slice = (arr, k) => (arr ? arr.slice(mi, mi + (end - start)).map((v) => nr(v, k)) : null);
      wv = slice(m.hourly.wave_height, 10);
      wp = slice(m.hourly.wave_period, 1);
      sl = slice(m.hourly.sea_level_height_msl, 100);
      if ([wv, wp, sl].every((a) => !a || a.every((v) => v == null))) wv = wp = sl = null;
    }
    sst = nr(m.current?.sea_surface_temperature, 10);
  }
  return {
    t0: h.time[start], off: x.utc_offset_seconds, elev: r0(x.elevation),
    w: pick(h.wind_speed_10m, r0), g: pick(h.wind_gusts_10m, r0), d: pick(h.wind_direction_10m, r0),
    c: pick(h.weather_code, r0), tp: pick(h.temperature_2m, r0), dy: pick(h.is_day, r0),
    p: pick(h.precipitation, (v) => Math.round((Number(v) || 0) * 10) / 10), pp: pick(h.precipitation_probability, r0),
    wv, wp, sl, sst,
  };
}

async function updateOnce() {
  const spots = JSON.parse(await readFile(SPOTS_FILE, 'utf8'));
  const previous = await loadPrevious();
  const forecast = {};
  let fresh = 0;
  log(`atualizando a previsão de ${spots.length} spots em lotes de ${BATCH}`);
  const batches = Math.ceil(spots.length / BATCH);
  for (let b = 0; b < spots.length; b += BATCH) {
    if (b > 0) await sleep(GAP_MS);
    const chunk = spots.slice(b, b + BATCH);
    const n = b / BATCH + 1;
    try {
      const wind = await getJson(WIND_URL, {
        ...coords(chunk), hourly: WIND_HOURLY, wind_speed_unit: 'kn', forecast_days: '4', timezone: 'auto',
      });
      // Marine data only for spots at the sea; lakes and rivers have no waves or tide in the model.
      const sea = chunk.filter((s) => s.water === 'ocean' || s.water === 'lagoon');
      let marine = [];
      if (sea.length) {
        await sleep(API_KEY ? 200 : 4000);
        try {
          marine = await getJson(MARINE_URL, {
            ...coords(sea), hourly: MARINE_HOURLY, current: 'sea_surface_temperature', forecast_days: '4', timezone: 'auto',
          });
        } catch (err) {
          log(`  lote ${n}: dados do mar falharam (${err.message}); seguindo só com o vento`);
        }
      }
      const marineById = new Map(sea.map((s, i) => [s.id, marine[i]]));
      chunk.forEach((s, i) => {
        if (wind[i]?.hourly) { forecast[s.id] = toForecast(wind[i], marineById.get(s.id)); fresh++; }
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
