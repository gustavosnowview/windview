#!/usr/bin/env node
// Survey of real wind observations near every spot (at most 5 km away), for checking the models.
//
//   node scripts/verify/stations-survey.mjs            writes data/stations.json
//   RADIUS_KM=10 node scripts/verify/stations-survey.mjs   (wider search, for exploration only)
//
// Catalogues read (all public, no key needed); downloaded once into STATIONS_CACHE (default: the
// system temp folder) and reused for a day:
//   metar      aviationweather.gov station list (airports that send METAR). History: Iowa Environmental
//              Mesonet ASOS/METAR archive (worldwide, free). Public domain.
//   ndbc       NOAA National Data Buoy Center (buoys, C-MAN coastal stations). Public domain.
//   coops      NOAA CO-OPS (Tides & Currents) stations with a meteorological sensor. Public domain.
//   meteostat  Meteostat station list (national networks + SYNOP + METAR). CC BY-NC 4.0: free,
//              non-commercial, with attribution. Some hours are filled with a model (dwd_mosmix);
//              the verification keeps only measured hours.
//   owm        OpenWindMap / Pioupiou anemometers (many at kite/paragliding spots). Community License:
//              free incl. commercial, attribution + "sharing" rule (see docs/verificacao-modelos.md).
//   holfuy     Holfuy stations (many at kite spots). Station list is public, but the data needs a key
//              given by Holfuy (or each station owner): listed so we know whom to ask.
// Windguru, iWindsurf/WindAlert and Weather Underground have no public station list or API whose terms
// allow this use, so they are not searched (see the docs).
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CACHE = process.env.STATIONS_CACHE || path.join(os.tmpdir(), 'windview-stations');
const RADIUS_KM = Number(process.env.RADIUS_KM) || 5;
const OUT = process.env.OUT || path.join(ROOT, 'data/stations.json');

const CATALOGS = {
  metar: 'https://aviationweather.gov/data/cache/stations.cache.json.gz',
  ndbc: 'https://www.ndbc.noaa.gov/data/stations/station_table.txt',
  coops: 'https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=met',
  meteostat: 'https://bulk.meteostat.net/v2/stations/lite.json.gz',
  owm: 'http://api.pioupiou.fr/v1/live-with-meta/all',
  holfuy: 'https://api.holfuy.com/stations/stations.json',
};

async function catalog(name) {
  await mkdir(CACHE, { recursive: true });
  const file = path.join(CACHE, name);
  try {
    if (Date.now() - (await stat(file)).mtimeMs < 86400e3) return readFile(file, 'utf8');
  } catch {}
  const res = await fetch(CATALOGS[name]);
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  let buf = Buffer.from(await res.arrayBuffer());
  if (buf[0] === 0x1f && buf[1] === 0x8b) buf = gunzipSync(buf);
  await writeFile(file, buf);
  return buf.toString('utf8');
}

export function km(lat1, lon1, lat2, lon2) {
  const R = 6371, r = Math.PI / 180;
  const a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// Every catalogue → one list of { source, id, name, lat, lon, elev, ...facts }.
async function loadAll() {
  const all = [];
  const add = (x) => { if (Number.isFinite(x.lat) && Number.isFinite(x.lon)) all.push(x); };

  for (const s of JSON.parse(await catalog('metar'))) {
    if (!s.icaoId || !(s.siteType || []).includes('METAR')) continue;
    add({ source: 'metar', id: s.icaoId, name: s.site, lat: s.lat, lon: s.lon, elev: s.elev,
      freq: '30–60 min (+ SPECI)', api: true, history: true, gusts: true,
      terms: 'domínio público (NOAA/AWC; histórico pelo Iowa Environmental Mesonet)', usable: true });
  }

  for (const line of (await catalog('ndbc')).split('\n')) {
    if (!line || line.startsWith('#')) continue;
    const f = line.split('|');
    const m = f[6]?.match(/([\d.]+) ([NS]) ([\d.]+) ([EW])/);
    if (!m) continue;
    add({ source: 'ndbc', id: f[0].toUpperCase(), name: f[4], lat: +m[1] * (m[2] === 'S' ? -1 : 1), lon: +m[3] * (m[4] === 'W' ? -1 : 1),
      kind: f[2], freq: '10 min a 1 h', api: true, history: true, gusts: true, terms: 'domínio público (NOAA)', usable: true,
      note: 'nem toda estação NDBC mede vento; o script de verificação confirma' });
  }

  for (const s of JSON.parse(await catalog('coops')).stations || []) {
    add({ source: 'coops', id: String(s.id), name: s.name, lat: s.lat, lon: s.lng, freq: '6 min', api: true, history: true, gusts: true,
      terms: 'domínio público (NOAA)', usable: true });
  }

  for (const s of JSON.parse(await catalog('meteostat'))) {
    const h = s.inventory?.hourly;
    if (!h?.end) continue; // no hourly data at all
    add({ source: 'meteostat', id: s.id, name: s.name?.en, lat: s.location.latitude, lon: s.location.longitude, elev: s.location.elevation,
      icao: s.identifiers?.icao || null, wmo: s.identifiers?.wmo || null, hourly: `${h.start}…${h.end}`,
      freq: '1 h', api: true, history: true, gusts: true,
      terms: 'CC BY-NC 4.0 (não comercial, com atribuição)', usable: true,
      note: 'algumas horas são preenchidas por modelo (dwd_mosmix); só horas medidas entram na verificação' });
  }

  for (const s of JSON.parse(await catalog('owm')).data || []) {
    add({ source: 'owm', id: String(s.id), name: s.meta?.name, lat: s.location?.latitude, lon: s.location?.longitude,
      state: s.status?.state, last: s.measurements?.date || null, freq: '4 min', api: true, history: true, gusts: true,
      terms: 'OpenWindMap Community License (grátis, inclusive comercial; atribuição; regra de compartilhamento)', usable: true });
  }

  for (const s of JSON.parse(await catalog('holfuy')).holfuyStationsList || []) {
    add({ source: 'holfuy', id: String(s.id), name: s.name, lat: s.location?.latitude, lon: s.location?.longitude, elev: s.location?.altitude,
      kind: s.type, freq: '1 min (ao vivo)', api: 'com chave', history: 'com chave', gusts: true,
      terms: 'dados só com chave dada pela Holfuy ou pelo dono da estação', usable: false });
  }
  return all;
}

async function main() {
  const spots = JSON.parse(await readFile(path.join(ROOT, 'data/spots.json'), 'utf8'));
  const stations = await loadAll();
  const out = {};
  for (const sp of spots) {
    const near = [];
    for (const st of stations) {
      if (Math.abs(st.lat - sp.lat) > 0.1 || Math.abs(st.lon - sp.lon) > 0.2 / Math.max(0.2, Math.cos((sp.lat * Math.PI) / 180))) continue;
      const d = km(sp.lat, sp.lon, st.lat, st.lon);
      if (d <= RADIUS_KM) near.push({ ...st, km: Math.round(d * 100) / 100 });
    }
    // A Meteostat station that is the same airport as a METAR already listed adds nothing new.
    const icaos = new Set(near.filter((s) => s.source === 'metar').map((s) => s.id));
    const list = near.filter((s) => !(s.source === 'meteostat' && s.icao && icaos.has(s.icao))).sort((a, b) => a.km - b.km);
    out[sp.id] = { name: sp.name, cc: sp.cc, lat: sp.lat, lon: sp.lon, water: sp.water, stations: list };
  }
  const withAny = Object.values(out).filter((s) => s.stations.length).length;
  const withUsable = Object.values(out).filter((s) => s.stations.some((x) => x.usable)).length;
  const bySource = {};
  for (const s of Object.values(out)) for (const x of new Set(s.stations.map((y) => y.source))) bySource[x] = (bySource[x] || 0) + 1;
  const doc = {
    generatedAt: new Date().toISOString(), radiusKm: RADIUS_KM, spots: spots.length, spotsWithStation: withAny,
    spotsWithUsableStation: withUsable, spotsBySource: bySource, catalogs: CATALOGS, spotsById: out,
  };
  await writeFile(OUT, JSON.stringify(doc, null, 1) + '\n');
  console.log(`${withAny}/${spots.length} spots com alguma estação até ${RADIUS_KM} km (${withUsable} com dados usáveis)`, bySource);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e); process.exit(1); });
