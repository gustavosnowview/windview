#!/usr/bin/env node
// Checks the wind models WindView blends against real measurements near the spots.
//
//   node scripts/verify/stations-survey.mjs        first: which stations are within 5 km (data/stations.json)
//   node scripts/verify/verify-models.mjs          then: download the last DAYS days and compare
//
//   DAYS=60            how far back (default 60; NOAA buoys keep only 45 days of recent data)
//   ONLY=kanaha,eilat  limit to these spots
//   MAX_PER_SPOT=2     stations checked per spot (the nearest usable ones)
//   CACHE=...          where downloads are kept between runs (default: the system temp folder)
//
// What it compares: for every hour with a measurement, the forecast that each model
// (ECMWF, GFS, UK Met Office, Météo-France, the same "seamless" models the app uses) had for that hour,
// and the WindView value (median of the models, as in scripts/update-weather.mjs), at three lead times:
//   d0 = the run closest to the hour (0–24 h ahead), d1 = the run one day earlier (24–48 h),
//   d2 = two days earlier. Past forecasts come from the Open-Meteo Previous Runs API, at the same grid
//   point the app uses for the spot.
// Measurements: METAR (Iowa Environmental Mesonet archive), NOAA NDBC buoys/coastal stations, NOAA
// CO-OPS, Meteostat (measured hours only; its model-filled hours are dropped) and OpenWindMap.
//
// Output: data/verification.json (every number) and docs/verificacao-resultados.md (tables).
// Changes nothing in the forecast the site shows.
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CACHE = process.env.CACHE || path.join(os.tmpdir(), 'windview-verify');
const DAYS = Number(process.env.DAYS) || 60;
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const MAX_PER_SPOT = Number(process.env.MAX_PER_SPOT) || 2;
const MS_TO_KN = 1.943844, KMH_TO_KN = 0.539957;
const MODELS = { ecmwf: 'ecmwf_ifs025', gfs: 'gfs_seamless', ukmo: 'ukmo_seamless', mf: 'meteofrance_seamless' };
const MK = Object.keys(MODELS);
const LEADS = ['d0', 'd1', 'd2'];
const DIR_MIN_KN = 5;   // direction is only compared when the measured wind is at least this strong
const RIDE_KN = 12;     // "rideable": a kite session needs about this much wind
const MIN_HOURS = 300;  // fewer matched hours than this: listed, but left out of the totals and corrections

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const ymd = (d) => d.toISOString().slice(0, 10);

const END = new Date(Date.now() - 3600e3); // up to one hour ago
const START = new Date(END.getTime() - DAYS * 86400e3);

/** GET with a cache file (a past day never changes, so a re-run does not hit the services again). */
async function cached(key, url, { gz = false, maxAgeH = 12 } = {}) {
  await mkdir(CACHE, { recursive: true });
  const file = path.join(CACHE, key.replace(/[^\w.-]/g, '_'));
  try { if (Date.now() - (await stat(file)).mtimeMs < maxAgeH * 3600e3) return readFile(file, 'utf8'); } catch {}
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'WindView model verification (windviewapp.com)' } });
    if (res.status === 404) { await writeFile(file, ''); return ''; }
    if (res.ok) {
      let buf = Buffer.from(await res.arrayBuffer());
      if (gz || (buf[0] === 0x1f && buf[1] === 0x8b)) { try { buf = gunzipSync(buf); } catch {} }
      await writeFile(file, buf);
      return buf.toString('utf8');
    }
    if (res.status === 429 || res.status >= 500) { await sleep(attempt * 20000); continue; }
    throw new Error(`${res.status} ${url.slice(0, 120)}: ${(await res.text()).slice(0, 120)}`);
  }
  throw new Error(`sem resposta: ${url.slice(0, 120)}`);
}

// ---------- measurements → raw list of { t (ms UTC), w, g, d } in knots ----------

async function obsMetar(id) {
  const q = new URLSearchParams({
    station: id, tz: 'Etc/UTC', format: 'onlycomma', latlon: 'no', missing: 'null', trace: 'null',
    year1: START.getUTCFullYear(), month1: START.getUTCMonth() + 1, day1: START.getUTCDate(),
    year2: END.getUTCFullYear(), month2: END.getUTCMonth() + 1, day2: END.getUTCDate() + 1,
  });
  for (const v of ['sknt', 'drct', 'gust']) q.append('data', v);
  q.append('report_type', '3'); q.append('report_type', '4');
  const txt = await cached(`metar-${id}-${ymd(END)}-${DAYS}`, `https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?${q}`);
  await sleep(1500);
  const out = [];
  for (const line of txt.split('\n').slice(1)) {
    const [, valid, sknt, drct] = line.split(',');
    if (!valid || sknt === 'null' || sknt === undefined) continue;
    // A METAR only reports a gust when it is well above the mean, so a missing gust is not "no gust":
    // gusts from METARs are left out of the comparison.
    out.push({ t: Date.parse(valid.replace(' ', 'T') + 'Z'), w: +sknt, g: null, d: drct === 'null' ? null : +drct });
  }
  return out;
}

async function obsNdbc(id) {
  const txt = await cached(`ndbc-${id}-${ymd(END)}`, `https://www.ndbc.noaa.gov/data/realtime2/${id}.txt`);
  const out = [];
  for (const line of txt.split('\n')) {
    if (!line || line.startsWith('#')) continue;
    const f = line.trim().split(/\s+/);
    const w = f[6] === 'MM' ? null : +f[6] * MS_TO_KN;
    if (w == null) continue;
    out.push({ t: Date.UTC(+f[0], +f[1] - 1, +f[2], +f[3], +f[4]), w, g: f[7] === 'MM' ? null : +f[7] * MS_TO_KN, d: f[5] === 'MM' ? null : +f[5] });
  }
  return out;
}

async function obsCoops(id) {
  const out = [];
  for (let a = START.getTime(); a < END.getTime(); a += 30 * 86400e3) {
    const b = Math.min(END.getTime(), a + 30 * 86400e3 - 60e3);
    const d = (x) => new Date(x).toISOString().slice(0, 16).replace(/[-T]/g, (c) => (c === 'T' ? ' ' : '')).replace(' ', '%20');
    const url = `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=wind&station=${id}&begin_date=${d(a)}&end_date=${d(b)}&units=english&time_zone=gmt&format=json&application=windview_verification`;
    const j = JSON.parse((await cached(`coops-${id}-${a}`, url, { maxAgeH: b < END.getTime() - 86400e3 ? 1e6 : 12 })) || '{}');
    for (const r of j.data || []) {
      if (r.s === '') continue;
      out.push({ t: Date.parse(r.t.replace(' ', 'T') + 'Z'), w: +r.s, g: r.g === '' ? null : +r.g, d: r.d === '' ? null : +r.d });
    }
  }
  return out;
}

async function obsMeteostat(id) {
  const out = [];
  for (let y = START.getUTCFullYear(); y <= END.getUTCFullYear(); y++) {
    const txt = await cached(`meteostat-${id}-${y}-${ymd(END)}`, `https://data.meteostat.net/hourly/${y}/${id}.csv.gz`, { gz: true });
    const [head, ...rows] = txt.split('\n');
    if (!head) continue;
    const H = head.split(','), ix = (k) => H.indexOf(k);
    const measured = (src) => src && !/forecast|mosmix|poi|model/i.test(src);
    for (const r of rows) {
      const f = r.split(',');
      if (f.length < 5 || f[ix('wspd')] === '' || !measured(f[ix('wspd_source')])) continue;
      const g = ix('wpgt') >= 0 && f[ix('wpgt')] !== '' && measured(f[ix('wpgt_source')]) ? +f[ix('wpgt')] * KMH_TO_KN : null;
      out.push({ t: Date.UTC(+f[0], +f[1] - 1, +f[2], +f[3]), w: +f[ix('wspd')] * KMH_TO_KN, g, d: f[ix('wdir')] === '' ? null : +f[ix('wdir')], hourly: true });
    }
  }
  return out;
}

async function obsOwm(id) {
  const out = [];
  for (let a = START.getTime(); a < END.getTime(); a += 15 * 86400e3) {
    const b = Math.min(END.getTime(), a + 15 * 86400e3);
    const url = `http://api.pioupiou.fr/v1/archive/${id}?start=${new Date(a).toISOString()}&stop=${new Date(b).toISOString()}`;
    const j = JSON.parse((await cached(`owm-${id}-${a}`, url, { maxAgeH: b < END.getTime() - 86400e3 ? 1e6 : 12 })) || '{}');
    for (const r of j.data || []) {
      if (r[4] == null) continue;
      out.push({ t: Date.parse(r[0]), w: r[4] * KMH_TO_KN, g: r[5] == null ? null : r[5] * KMH_TO_KN, d: r[6] });
    }
    await sleep(500);
  }
  return out;
}

const FETCH = { metar: obsMetar, ndbc: obsNdbc, coops: obsCoops, meteostat: obsMeteostat, owm: obsOwm };

/** Raw readings → one value per UTC hour, comparable with a model's value at that hour:
 *  mean wind = average of readings within 10 min of the hour (else the nearest one within 30 min);
 *  gust = highest gust in the hour before (what the models' hourly gust means);
 *  direction = vector average of the same readings as the mean wind. */
function hourly(raw) {
  const H = 3600e3, byHour = new Map();
  const slot = (h) => { if (!byHour.has(h)) byHour.set(h, { near: [], gusts: [] }); return byHour.get(h); };
  for (const r of raw) {
    if (!Number.isFinite(r.t) || !Number.isFinite(r.w) || r.w < 0 || r.w > 120) continue;
    if (r.hourly) { const s = slot(r.t); s.near.push({ ...r, dt: 0 }); if (r.g != null) s.gusts.push(r.g); continue; }
    const h = Math.round(r.t / H) * H;
    slot(h).near.push({ ...r, dt: Math.abs(r.t - h) });
    if (r.g != null) slot(Math.ceil(r.t / H) * H).gusts.push(r.g);
  }
  const out = new Map();
  for (const [h, s] of byHour) {
    let pick = s.near.filter((r) => r.dt <= 10 * 60e3);
    if (!pick.length && s.near.length) pick = [s.near.reduce((a, b) => (a.dt <= b.dt ? a : b))];
    if (!pick.length) continue;
    const w = pick.reduce((a, r) => a + r.w, 0) / pick.length;
    let u = 0, v = 0;
    for (const r of pick) if (r.d != null && r.w > 0) { u += r.w * Math.sin((r.d * Math.PI) / 180); v += r.w * Math.cos((r.d * Math.PI) / 180); }
    const d = u || v ? ((Math.atan2(u, v) * 180) / Math.PI + 360) % 360 : null;
    out.set(h, { w, d, g: s.gusts.length ? Math.max(...s.gusts) : null });
  }
  return out;
}

// ---------- past forecasts ----------

async function forecasts(spot) {
  const vars = [];
  for (const v of ['wind_speed_10m', 'wind_gusts_10m', 'wind_direction_10m']) vars.push(v, `${v}_previous_day1`, `${v}_previous_day2`);
  const q = new URLSearchParams({
    latitude: spot.lat, longitude: spot.lon, hourly: vars.join(','), models: Object.values(MODELS).join(','),
    wind_speed_unit: 'kn', timezone: 'GMT', start_date: ymd(START), end_date: ymd(END),
  });
  const j = JSON.parse(await cached(`fc-${spot.id}-${ymd(START)}-${ymd(END)}`, `https://previous-runs-api.open-meteo.com/v1/forecast?${q}`));
  const h = j.hourly;
  const suffix = { d0: '', d1: '_previous_day1', d2: '_previous_day2' };
  const byHour = new Map();
  h.time.forEach((t, i) => {
    const row = {};
    for (const L of LEADS) {
      row[L] = {};
      for (const m of MK) {
        const get = (v) => h[`${v}${suffix[L]}_${MODELS[m]}`]?.[i] ?? null;
        row[L][m] = { w: get('wind_speed_10m'), g: get('wind_gusts_10m'), d: get('wind_direction_10m') };
      }
    }
    byHour.set(Date.parse(t + 'Z'), row);
  });
  return { byHour, gridLat: j.latitude, gridLon: j.longitude, gridElev: j.elevation };
}

const median = (a) => {
  const s = a.filter((v) => v != null).sort((x, y) => x - y);
  if (!s.length) return null;
  const k = s.length >> 1;
  return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
};

/** The WindView value exactly as scripts/update-weather.mjs builds it. */
function windview(ms) {
  let u = 0, v = 0;
  for (const x of ms) {
    if (x.w == null || x.d == null) continue;
    const r = (x.d * Math.PI) / 180, k = Math.max(x.w, 0.5);
    u += k * Math.sin(r); v += k * Math.cos(r);
  }
  return {
    w: median(ms.map((x) => x.w)), g: median(ms.map((x) => x.g)),
    d: u || v ? ((Math.atan2(u, v) * 180) / Math.PI + 360) % 360 : null,
    lo: Math.min(...ms.map((x) => x.w ?? Infinity)), hi: Math.max(...ms.map((x) => x.w ?? -Infinity)),
  };
}

const angle = (a, b) => { const x = Math.abs(a - b) % 360; return x > 180 ? 360 - x : x; };

// ---------- statistics ----------

function stats(pairs) {
  // pairs: [{ f, o }] (speed or gust)
  const n = pairs.length;
  if (!n) return null;
  let e = 0, ae = 0, se = 0, so = 0, sf = 0;
  for (const { f, o } of pairs) { e += f - o; ae += Math.abs(f - o); se += (f - o) ** 2; so += o; sf += f; }
  return { n, bias: e / n, mae: ae / n, rmse: Math.sqrt(se / n), meanObs: so / n, meanFc: sf / n };
}
const r1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
const tidy = (s) => s && Object.fromEntries(Object.entries(s).map(([k, v]) => [k, k === 'n' ? v : r1(v)]));

/** Hours where the station measured and every lead has at least 3 models. */
function matched(obs, fc, lon) {
  const rows = [];
  for (const [t, o] of obs) {
    const f = fc.get(t);
    if (!f) continue;
    const solar = (new Date(t).getUTCHours() + lon / 15 + 24) % 24;
    rows.push({ t, o, f, day: solar >= 9 && solar < 18 });
  }
  return rows.sort((a, b) => a.t - b.t);
}

const SERIES = [...MK, 'windview', 'mean'];
function seriesValue(row, L, s) {
  const ms = MK.map((m) => row.f[L][m]);
  if (s === 'windview') return windview(ms);
  if (s === 'mean') {
    const ws = ms.map((x) => x.w).filter((v) => v != null), gs = ms.map((x) => x.g).filter((v) => v != null);
    return { w: ws.length ? ws.reduce((a, b) => a + b) / ws.length : null, g: gs.length ? gs.reduce((a, b) => a + b) / gs.length : null, d: windview(ms).d };
  }
  return row.f[L][s];
}

function evaluate(rows) {
  const res = {};
  for (const L of LEADS) {
    res[L] = {};
    for (const s of SERIES) {
      const sp = [], gp = [], dp = [], ride = { hit: 0, miss: 0, falseAlarm: 0, quiet: 0 };
      for (const r of rows) {
        const v = seriesValue(r, L, s);
        if (v?.w == null) continue;
        sp.push({ f: v.w, o: r.o.w });
        if (v.g != null && r.o.g != null) gp.push({ f: v.g, o: r.o.g });
        if (v.d != null && r.o.d != null && r.o.w >= DIR_MIN_KN) dp.push(angle(v.d, r.o.d));
        if (r.day) {
          const fo = v.w >= RIDE_KN, oo = r.o.w >= RIDE_KN;
          ride[fo && oo ? 'hit' : !fo && oo ? 'miss' : fo && !oo ? 'falseAlarm' : 'quiet']++;
        }
      }
      res[L][s] = {
        speed: tidy(stats(sp)), gust: tidy(stats(gp)),
        dir: dp.length ? { n: dp.length, mae: r1(dp.reduce((a, b) => a + b, 0) / dp.length), within45: r1((100 * dp.filter((x) => x <= 45).length) / dp.length) } : null,
        ride,
      };
    }
    // Is the measured wind inside the range the app shows between the models?
    let inside = 0, n = 0;
    for (const r of rows) {
      const v = windview(MK.map((m) => r.f[L][m]));
      if (!Number.isFinite(v.lo)) continue;
      n++; if (r.o.w >= v.lo - 1 && r.o.w <= v.hi + 1) inside++;
    }
    res[L].insideRangePct = n ? r1((100 * inside) / n) : null;
  }
  return res;
}

/** Out-of-sample test of corrections: learn on the first 2/3 of the hours, score on the last 1/3. */
function corrections(rows, L = 'd1') {
  const cut = Math.floor((rows.length * 2) / 3);
  const train = rows.slice(0, cut), test = rows.slice(cut);
  if (train.length < 100 || test.length < 50) return null;
  const val = (r, s) => seriesValue(r, L, s)?.w;
  const mae = (rs, f) => { let a = 0, n = 0; for (const r of rs) { const x = f(r); if (x == null) continue; a += Math.abs(x - r.o.w); n++; } return n ? a / n : null; };
  const ratio = (rs, f) => { let so = 0, sf = 0; for (const r of rs) { const x = f(r); if (x == null) continue; so += r.o.w; sf += x; } return sf > 0 ? so / sf : 1; };
  const trainMae = Object.fromEntries(MK.map((m) => [m, mae(train, (r) => val(r, m))]));
  const best = MK.filter((m) => trainMae[m] != null).sort((a, b) => trainMae[a] - trainMae[b])[0];
  const wts = Object.fromEntries(MK.map((m) => [m, trainMae[m] ? 1 / trainMae[m] ** 2 : 0]));
  const weighted = (r) => {
    let a = 0, b = 0;
    for (const m of MK) { const x = val(r, m); if (x != null && wts[m]) { a += wts[m] * x; b += wts[m]; } }
    return b ? a / b : null;
  };
  // Median without the one model that is persistently off here (largest train error, if clearly worse
  // than the median itself): fixes a model whose grid cell is wrong for this coast without touching the others.
  const wvTrain = mae(train, (r) => val(r, 'windview'));
  const worst = MK.filter((m) => trainMae[m] != null).sort((a, b) => trainMae[b] - trainMae[a])[0];
  const drop = trainMae[worst] > 1.3 * wvTrain ? worst : null;
  const dropped = (r) => median(MK.filter((m) => m !== drop).map((m) => val(r, m)));
  const kWv = ratio(train, (r) => val(r, 'windview'));
  const kW = ratio(train, weighted);
  const out = {
    trainHours: train.length, testHours: test.length, lead: L,
    windview: mae(test, (r) => val(r, 'windview')),
    windviewScaled: mae(test, (r) => { const x = val(r, 'windview'); return x == null ? null : x * kWv; }),
    bestModel: mae(test, (r) => val(r, best)),
    weighted: mae(test, weighted),
    weightedScaled: mae(test, (r) => { const x = weighted(r); return x == null ? null : x * kW; }),
    withoutWorst: mae(test, dropped), dropped: drop,
    best, factor: Math.round(kWv * 100) / 100,
    weights: Object.fromEntries(MK.map((m) => [m, Math.round((wts[m] / MK.reduce((a, k) => a + wts[k], 0)) * 100) / 100])),
  };
  for (const k of ['windview', 'windviewScaled', 'withoutWorst', 'bestModel', 'weighted', 'weightedScaled']) out[k] = r1(out[k]);
  return out;
}

// ---------- report ----------

const NAMES = { ecmwf: 'ECMWF', gfs: 'GFS', ukmo: 'UKMO', mf: 'Météo-France', windview: 'WindView (mediana)', mean: 'média dos 4' };
const f1 = (x) => (x == null ? '–' : (x > 0 ? '+' : '') + x.toFixed(1));
const p1 = (x) => (x == null ? '–' : x.toFixed(1));

function overallTable(L, title, ov) {
  L.push(`## ${title}`, '');
  L.push('| série | horas | viés vel. | erro abs. vel. | RMSE vel. | viés rajada | erro abs. rajada | erro direção | dir. ≤45° | sessão ≥12 kn: acerto / perdida / alarme falso |', '|---|---|---|---|---|---|---|---|---|---|');
  for (const s of SERIES) {
    const x = ov[s];
    L.push(`| ${NAMES[s]} | ${x.speed?.n ?? 0} | ${f1(x.speed?.bias)} | ${p1(x.speed?.mae)} | ${p1(x.speed?.rmse)} | ${f1(x.gust?.bias)} | ${p1(x.gust?.mae)} | ${x.dir ? x.dir.mae.toFixed(0) + '°' : '–'} | ${x.dir ? x.dir.within45.toFixed(0) + '%' : '–'} | ${x.ride.hit} / ${x.ride.miss} / ${x.ride.falseAlarm} |`);
  }
  L.push('', `Medição dentro da faixa entre os modelos (±1 nó): ${ov.insideRangePct ?? '–'}% das horas.`, '');
}

function markdown(results, overall, overallDay) {
  const L = [];
  L.push(`# Verificação dos modelos contra medições (gerado por scripts/verify/verify-models.mjs)`, '');
  L.push(`Período: ${ymd(START)} a ${ymd(END)} (${DAYS} dias). Velocidades em nós. Viés = previsão − medição (positivo = o modelo exagera).`);
  L.push(`d0 = rodada mais recente antes da hora (0–24 h de antecedência), d1 = rodada do dia anterior (24–48 h), d2 = dois dias antes.`);
  L.push(`Direção só nas horas com pelo menos ${DIR_MIN_KN} nós medidos. Rajadas só onde a estação mede rajada em todas as horas (não METAR).`, '');
  for (const lead of LEADS) overallTable(L, `Todas as estações juntas, ${lead}`, overall[lead]);
  for (const lead of LEADS) overallTable(L, `Só de dia (9h–18h hora solar), ${lead}`, overallDay[lead]);
  L.push(`Totais com uma estação por spot (a mais próxima com dados), sem as estações suspeitas (⚠︎).`, '');
  L.push('## Por estação (d1, todas as horas): erro absoluto da velocidade e viés por modelo', '');
  L.push('| spot | estação | km | horas | vento médio medido | ECMWF | GFS | UKMO | Météo-France | WindView | melhor | dentro da faixa |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const r of results) {
    const e = r.eval.d1;
    const cell = (s) => (e[s].speed ? `${p1(e[s].speed.mae)} (${f1(e[s].speed.bias)})` : '–');
    const best = [...MK, 'windview'].filter((s) => e[s].speed).sort((a, b) => e[a].speed.mae - e[b].speed.mae)[0];
    L.push(`| ${r.spot}${r.suspect ? ' ⚠︎' : ''} | ${r.source}:${r.station} | ${r.km} | ${e.windview.speed?.n ?? 0} | ${p1(e.windview.speed?.meanObs)} | ${cell('ecmwf')} | ${cell('gfs')} | ${cell('ukmo')} | ${cell('mf')} | ${cell('windview')} | ${NAMES[best] ?? '–'} | ${e.insideRangePct ?? '–'}% |`);
  }
  L.push('', '## Correções testadas fora da amostra (aprendidas nos primeiros 2/3 das horas, medidas no último 1/3, d1)', '');
  const ok = results.filter((r) => r.corrections && !r.suspect);
  const avg = (k) => ok.reduce((a, r) => a + r.corrections[k], 0) / ok.length;
  const better = (k) => ok.filter((r) => r.corrections[k] < r.corrections.windview - 0.05).length;
  const worse = (k) => ok.filter((r) => r.corrections[k] > r.corrections.windview + 0.05).length;
  L.push(`Média de ${ok.length} estações (sem as suspeitas), erro absoluto da velocidade no período de teste:`, '');
  L.push('| correção | erro abs. médio | estações que melhoram | que pioram |', '|---|---|---|---|');
  for (const [k, label] of [['windview', 'nenhuma (WindView hoje)'], ['withoutWorst', 'mediana sem o pior modelo do spot'], ['windviewScaled', 'WindView × fator do spot'], ['bestModel', 'só o melhor modelo do spot'], ['weighted', 'pesos por spot'], ['weightedScaled', 'pesos × fator']]) {
    L.push(`| ${label} | ${p1(avg(k))} | ${k === 'windview' ? '–' : better(k)} | ${k === 'windview' ? '–' : worse(k)} |`);
  }
  L.push('', '| spot | estação | horas teste | WindView hoje | sem o pior modelo | modelo tirado | WindView × fator | fator | melhor modelo só | pesos por spot | pesos × fator | pesos (ECMWF/GFS/UKMO/MF) |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const r of results) {
    const c = r.corrections;
    if (!c) continue;
    L.push(`| ${r.spot}${r.suspect ? ' ⚠︎' : ''} | ${r.source}:${r.station} | ${c.testHours} | ${p1(c.windview)} | ${p1(c.withoutWorst)} | ${c.dropped ? NAMES[c.dropped] : '–'} | ${p1(c.windviewScaled)} | ${c.factor} | ${p1(c.bestModel)} (${NAMES[c.best]}) | ${p1(c.weighted)} | ${p1(c.weightedScaled)} | ${MK.map((m) => c.weights[m]).join(' / ')} |`);
  }
  L.push('', '⚠︎ = estação suspeita (poucas horas ou medição incoerente), fora das médias.');
  return L.join('\n') + '\n';
}

/** data/model-weights.json, read by scripts/update-weather.mjs: for each spot with a good station, how much each
 *  model counts in the wind speed (1 / error², from the whole period, previous-day forecasts). Only spots where the
 *  out-of-sample test showed the weights do not make things worse; everywhere else the app keeps the median.
 *  NO_WEIGHTS=1 skips writing it (to explore without changing what the next forecast run will use). */
async function writeWeights(results) {
  if (process.env.NO_WEIGHTS) return;
  const spots = {};
  for (const r of results) {
    if (r.suspect || spots[r.spot] || r.hours < MIN_HOURS) continue; // nearest good station per spot
    const c = r.corrections;
    if (!c || c.weighted > c.windview + 0.05) continue;
    const mae = Object.fromEntries(MK.map((m) => [m, r.eval.d1[m].speed?.mae]));
    if (MK.some((m) => !mae[m])) continue;
    const raw = Object.fromEntries(MK.map((m) => [m, 1 / mae[m] ** 2]));
    const sum = MK.reduce((a, m) => a + raw[m], 0);
    spots[r.spot] = {
      ...Object.fromEntries(MK.map((m) => [m, Math.round((raw[m] / sum) * 1000) / 1000])),
      station: `${r.source}:${r.station}`, km: r.km, hours: r.hours,
      mae: { ...mae, windview: r.eval.d1.windview.speed.mae },
      test: { median: c.windview, weighted: c.weighted },
    };
  }
  const doc = {
    about: 'Pesos de cada modelo na velocidade do vento, por spot, a partir de medições até 5 km (docs/verificacao-modelos.md). Gerado por scripts/verify/verify-models.mjs; spots fora da lista usam a mediana.',
    generatedAt: new Date().toISOString(), period: { start: ymd(START), end: ymd(END) },
    models: MODELS, spots,
  };
  await writeFile(path.join(ROOT, 'data/model-weights.json'), JSON.stringify(doc, null, 1) + '\n');
  log(`pesos gravados para ${Object.keys(spots).length} spots em data/model-weights.json`);
}

async function main() {
  const survey = JSON.parse(await readFile(path.join(ROOT, 'data/stations.json'), 'utf8'));
  const spots = JSON.parse(await readFile(path.join(ROOT, 'data/spots.json'), 'utf8'));
  const spotById = new Map(spots.map((s) => [s.id, s]));
  const results = [], skipped = [];
  const allRows = [], counted = new Set();
  for (const [id, entry] of Object.entries(survey.spotsById)) {
    if (ONLY.length && !ONLY.includes(id)) continue;
    const usable = entry.stations.filter((s) => s.usable && FETCH[s.source]);
    if (!usable.length) continue;
    const spot = spotById.get(id);
    let fc;
    try { fc = await forecasts(spot); } catch (e) { log(`${id}: previsão passada falhou (${e.message})`); continue; }
    await sleep(1000);
    let done = 0;
    for (const st of usable) {
      if (done >= MAX_PER_SPOT) break;
      let obs;
      try { obs = hourly(await FETCH[st.source](st.id)); } catch (e) { skipped.push({ spot: id, station: `${st.source}:${st.id}`, why: e.message }); continue; }
      const rows = matched(obs, fc.byHour, spot.lon);
      if (rows.length < 48) { skipped.push({ spot: id, station: `${st.source}:${st.id}`, why: `só ${rows.length} horas com medição` }); continue; }
      done++;
      const ev = evaluate(rows);
      // Suspect: too few hours, or the station reads under half (or over double) what every model says,
      // which at 5 km is more likely a sheltered/broken sensor or a unit problem than a forecast error.
      const ratios = MK.map((m) => ev.d1[m].speed && ev.d1[m].speed.meanObs / Math.max(0.5, ev.d1[m].speed.meanFc)).filter(Boolean);
      const suspect = rows.length < MIN_HOURS || ratios.every((x) => x < 0.5) || ratios.every((x) => x > 2) || ev.d1.windview.speed.mae > 6;
      results.push({ suspect, spot: id, cc: spot.cc, cont: spot.cont, water: spot.water, source: st.source, station: st.id, stationName: st.name, km: st.km,
        grid: { lat: fc.gridLat, lon: fc.gridLon, elev: fc.gridElev }, hours: rows.length, eval: ev, corrections: corrections(rows) });
      if (!suspect && !counted.has(id)) { counted.add(id); allRows.push(...rows); } // one station per spot in the overall numbers
      log(`${id} ← ${st.source}:${st.id} (${st.km} km): ${rows.length} h, erro abs. d1 WindView ${ev.d1.windview.speed.mae.toFixed(1)} kn, viés ${f1(ev.d1.windview.speed.bias)}`);
    }
  }
  const overall = evaluate(allRows);
  const overallDay = evaluate(allRows.filter((r) => r.day));
  const doc = { generatedAt: new Date().toISOString(), start: START.toISOString(), end: END.toISOString(), days: DAYS, overall, overallDay, results, skipped };
  await writeFile(path.join(ROOT, 'data/verification.json'), JSON.stringify(doc, null, 1) + '\n');
  await mkdir(path.join(ROOT, 'docs'), { recursive: true });
  await writeFile(path.join(ROOT, 'docs/verificacao-resultados.md'), markdown(results, overall, overallDay));
  await writeWeights(results);
  log(`pronto: ${results.length} estações em ${new Set(results.map((r) => r.spot)).size} spots; ${skipped.length} sem dados suficientes`);
}

main().catch((e) => { console.error(e); process.exit(1); });
