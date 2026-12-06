#!/usr/bin/env node
// Sends the wind-alert notifications ("tell me when Preá gets 18+ knots") to the riders' phones.
// Runs right after each forecast update (.github/workflows/weather.yml) and reads everything from Supabase:
//   forecast_snapshot (scripts/update-weather.mjs), alerts (supabase/accounts.sql),
//   push_tokens and alert_log (supabase/push.sql), profiles.lang for the language.
//
// When does a rider get one?
//   - The spot's forecast reaches their minimum for at least 2 hours in a row in daylight (08–18 h, spot time).
//   - Today's remaining hours, or tomorrow from 15 h on (the heads-up the afternoon before).
//   - Never between 21 h and 7 h at the spot, and at most once per spot per day (alert_log).
//
// Keys (GitHub → Settings → Secrets and variables → Actions):
//   SUPABASE_SECRET_KEY                      required
//   APNS_KEY_P8, APNS_KEY_ID, APNS_TEAM_ID   iPhone (Apple Developer → Keys → Apple Push Notifications service)
//   FCM_SERVICE_ACCOUNT                      Android (Firebase → Project settings → Service accounts → JSON)
// Without the Apple/Google keys, or with --dry, it only prints what it would send.
import { connect } from 'node:http2';
import { createSign, sign as edSign, createPrivateKey } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const SB_URL = (process.env.SUPABASE_URL || 'https://sgucsmncjevvtesnvolc.supabase.co').replace(/\/$/, '');
const SB_SECRET = process.env.SUPABASE_SECRET_KEY || '';
const APNS = { key: process.env.APNS_KEY_P8 || '', keyId: process.env.APNS_KEY_ID || '', team: process.env.APNS_TEAM_ID || '' };
const FCM = process.env.FCM_SERVICE_ACCOUNT ? JSON.parse(process.env.FCM_SERVICE_ACCOUNT) : null;
const BUNDLE_ID = 'com.windviewapp.app';
const DRY = process.argv.includes('--dry');
const H = 3_600_000;

// ---- Texts (the rider's language from their profile, else the phone's)
const T = {
  pt: { kn: 'nós', today: 'hoje', tomorrow: 'amanhã', hour: (h) => `${h}h`, body: (a, b, g, m) => `Entre ${a} e ${b}, rajadas de até ${g} nós. Seu alerta: ${m}+ nós.` },
  en: { kn: 'knots', today: 'today', tomorrow: 'tomorrow', hour: (h) => `${h}:00`, body: (a, b, g, m) => `From ${a} to ${b}, gusts up to ${g} knots. Your alert: ${m}+ knots.` },
  es: { kn: 'nudos', today: 'hoy', tomorrow: 'mañana', hour: (h) => `${h}:00`, body: (a, b, g, m) => `De ${a} a ${b}, rachas de hasta ${g} nudos. Tu alerta: ${m}+ nudos.` },
  fr: { kn: 'nœuds', today: 'aujourd’hui', tomorrow: 'demain', hour: (h) => `${h}h`, body: (a, b, g, m) => `De ${a} à ${b}, rafales jusqu’à ${g} nœuds. Votre alerte : ${m}+ nœuds.` },
  de: { kn: 'Knoten', today: 'heute', tomorrow: 'morgen', hour: (h) => `${h} Uhr`, body: (a, b, g, m) => `Von ${a} bis ${b}, Böen bis ${g} Knoten. Dein Alarm: ${m}+ Knoten.` },
  it: { kn: 'nodi', today: 'oggi', tomorrow: 'domani', hour: (h) => `${h}:00`, body: (a, b, g, m) => `Dalle ${a} alle ${b}, raffiche fino a ${g} nodi. Il tuo avviso: ${m}+ nodi.` },
  ja: { kn: 'ノット', today: '今日', tomorrow: '明日', hour: (h) => `${h}時`, body: (a, b, g, m) => `${a}〜${b}、最大瞬間${g}ノット。アラート：${m}ノット以上。` },
};
export function message(lang, spotName, w) {
  const t = T[lang] || T.en;
  return {
    title: `💨 ${spotName}: ${w.peak} ${t.kn} ${w.when === 'today' ? t.today : t.tomorrow}`,
    body: t.body(t.hour(w.from), t.hour(w.to + 1), w.gust, w.min),
  };
}

// ---- When is it windy enough? (pure: easy to test with node --test)
/**
 * The first daylight window (≥2 h in a row at or above `min` knots, 08–18 h spot time) still ahead
 * today, or tomorrow when it is already 15 h or later at the spot. Null when quiet hours or no wind.
 */
export function windowFor(f, min, nowMs) {
  if (!f?.w?.length || f.off == null) return null;
  const startUtc = Date.parse(f.t0 + ':00Z') - f.off * 1000;
  const local = new Date(nowMs + f.off * 1000);
  const hourNow = local.getUTCHours();
  if (hourNow < 7 || hourNow >= 21) return null;
  const today = local.toISOString().slice(0, 10);
  const tomorrow = new Date(local.getTime() + 24 * H).toISOString().slice(0, 10);
  const days = { [today]: [], [tomorrow]: [] };
  const i0 = Math.floor((nowMs - startUtc) / H) + 1; // from the next full hour
  for (let i = Math.max(0, i0); i < f.w.length; i++) {
    const t = new Date(Date.parse(f.t0 + ':00Z') + i * H);
    const day = t.toISOString().slice(0, 10), h = t.getUTCHours();
    if (!(day in days) || h < 8 || h > 18 || f.dy?.[i] === 0) continue;
    days[day].push({ h, w: f.w[i], g: f.g?.[i] ?? f.w[i] });
  }
  const order = hourNow >= 15 ? [[today, 'today'], [tomorrow, 'tomorrow']] : [[today, 'today']];
  for (const [day, when] of order) {
    let run = [];
    let best = null;
    for (const x of [...days[day], { h: 99, w: -1 }]) {
      const ok = x.w != null && x.w >= min && (!run.length || x.h === run[run.length - 1].h + 1);
      if (ok) { run.push(x); continue; }
      if (run.length >= 2 && !best) best = run;
      run = x.w != null && x.w >= min ? [x] : [];
    }
    if (best) {
      return {
        day, when, min, from: best[0].h, to: best[best.length - 1].h,
        peak: Math.max(...best.map((x) => x.w)), gust: Math.max(...best.map((x) => x.g)),
      };
    }
  }
  return null;
}

// ---- Supabase (secret key: reads every rider's alerts; never shipped to the site)
function sbHeaders(extra = {}) {
  const h = { apikey: SB_SECRET, 'Content-Type': 'application/json', ...extra };
  if (SB_SECRET.startsWith('eyJ')) h.Authorization = `Bearer ${SB_SECRET}`;
  return h;
}
async function sb(path, init = {}) {
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, { ...init, headers: sbHeaders(init.headers) });
  if (!res.ok) throw new Error(`Supabase ${path.split('?')[0]} ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.status === 204 || init.method === 'DELETE' ? null : res.json();
}

// ---- Apple (APNs, token-based auth with the .p8 key)
const b64u = (b) => Buffer.from(b).toString('base64url');
let apnsJwt = null;
function apnsToken() {
  if (apnsJwt) return apnsJwt;
  const head = b64u(JSON.stringify({ alg: 'ES256', kid: APNS.keyId }));
  const claims = b64u(JSON.stringify({ iss: APNS.team, iat: Math.floor(Date.now() / 1000) }));
  const key = createPrivateKey(APNS.key.replace(/\\n/g, '\n'));
  const sig = edSign('sha256', Buffer.from(`${head}.${claims}`), { key, dsaEncoding: 'ieee-p1363' });
  return (apnsJwt = `${head}.${claims}.${b64u(sig)}`);
}
function apnsSend(host, token, payload) {
  return new Promise((resolve) => {
    const client = connect(`https://${host}`);
    client.on('error', (e) => resolve({ status: 0, reason: e.message }));
    const req = client.request({
      ':method': 'POST', ':path': `/3/device/${token}`,
      authorization: `bearer ${apnsToken()}`, 'apns-topic': BUNDLE_ID, 'apns-push-type': 'alert', 'apns-priority': '10',
      'content-type': 'application/json',
    });
    let status = 0, body = '';
    req.on('response', (h) => { status = h[':status']; });
    req.on('data', (c) => { body += c; });
    req.on('end', () => { client.close(); resolve({ status, reason: body ? JSON.parse(body).reason : '' }); });
    req.end(JSON.stringify(payload));
  });
}
/** 'ok', 'gone' (remove the token) or an error text. Development builds use Apple's sandbox. */
async function sendIos(token, msg, url) {
  const payload = { aps: { alert: msg, sound: 'default' }, url };
  let r = await apnsSend('api.push.apple.com', token, payload);
  if (r.status === 400 && r.reason === 'BadDeviceToken') r = await apnsSend('api.sandbox.push.apple.com', token, payload);
  if (r.status === 200) return 'ok';
  if (r.status === 410 || r.reason === 'BadDeviceToken' || r.reason === 'Unregistered') return 'gone';
  return `APNs ${r.status} ${r.reason}`;
}

// ---- Google (FCM HTTP v1 with the service-account key)
let fcmAccess = null;
async function fcmToken() {
  if (fcmAccess) return fcmAccess;
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64u(JSON.stringify({ iss: FCM.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: FCM.token_uri, iat: now, exp: now + 3600 }));
  const s = createSign('RSA-SHA256').update(`${head}.${claims}`).sign(FCM.private_key);
  const res = await fetch(FCM.token_uri, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${claims}.${b64u(s)}` }),
  });
  if (!res.ok) throw new Error(`FCM login ${res.status}`);
  return (fcmAccess = (await res.json()).access_token);
}
async function sendAndroid(token, msg, url) {
  const res = await fetch(`https://fcm.googleapis.com/v1/projects/${FCM.project_id}/messages:send`, {
    method: 'POST', headers: { Authorization: `Bearer ${await fcmToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: { token, notification: msg, data: { url }, android: { priority: 'high' } } }),
  });
  if (res.ok) return 'ok';
  const text = await res.text();
  if (res.status === 404 || /UNREGISTERED|INVALID_ARGUMENT/.test(text)) return 'gone';
  return `FCM ${res.status} ${text.slice(0, 120)}`;
}

// ---- Main
async function main() {
  if (!SB_SECRET) throw new Error('Falta SUPABASE_SECRET_KEY.');
  const canIos = Boolean(APNS.key && APNS.keyId && APNS.team);
  const canAndroid = Boolean(FCM);
  const spots = new Map(JSON.parse(await readFile(new URL('../data/spots.json', import.meta.url), 'utf8')).map((s) => [s.id, s]));
  const since = new Date(Date.now() - 2 * 24 * H).toISOString().slice(0, 10);
  const [snap, alerts, tokens, profiles, log] = await Promise.all([
    sb('forecast_snapshot?id=eq.1&select=forecast'),
    sb('alerts?select=user_id,spot_id,min_kn'),
    sb('push_tokens?select=token,user_id,platform,lang'),
    sb('profiles?select=id,lang'),
    sb(`alert_log?select=user_id,spot_id,day&day=gte.${since}`),
  ]);
  const forecast = snap[0]?.forecast || {};
  const byUser = new Map();
  for (const t of tokens) byUser.set(t.user_id, [...(byUser.get(t.user_id) || []), t]);
  const langOf = new Map(profiles.map((p) => [p.id, p.lang]));
  const sent = new Set(log.map((r) => `${r.user_id}|${r.spot_id}|${r.day}`));
  const now = Date.now();
  let count = 0, skipped = 0;

  for (const a of alerts) {
    const phones = byUser.get(a.user_id);
    if (!phones?.length) continue; // no app with notifications allowed (email comes later)
    const w = windowFor(forecast[a.spot_id], a.min_kn, now);
    if (!w || sent.has(`${a.user_id}|${a.spot_id}|${w.day}`)) continue;
    const spot = spots.get(a.spot_id);
    let delivered = false;
    for (const p of phones) {
      const lang = langOf.get(a.user_id) || p.lang || 'en';
      const msg = message(lang, spot?.name || a.spot_id, w);
      const url = `/${T[lang] ? lang : 'en'}/spot/${a.spot_id}`;
      const able = p.platform === 'ios' ? canIos : canAndroid;
      if (DRY || !able) {
        console.log(`[teste] ${p.platform} ${a.spot_id} ${w.day} → ${msg.title} | ${msg.body}`);
        skipped++;
        continue;
      }
      const r = p.platform === 'ios' ? await sendIos(p.token, msg, url) : await sendAndroid(p.token, msg, url);
      if (r === 'ok') { delivered = true; count++; }
      else if (r === 'gone') await sb(`push_tokens?token=eq.${encodeURIComponent(p.token)}`, { method: 'DELETE' });
      else console.log(`::warning::${a.spot_id}: ${r}`);
    }
    if (delivered) {
      sent.add(`${a.user_id}|${a.spot_id}|${w.day}`);
      await sb('alert_log', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' }, body: JSON.stringify({ user_id: a.user_id, spot_id: a.spot_id, day: w.day }) });
    }
  }
  console.log(`Alertas: ${count} notificações enviadas${skipped ? `, ${skipped} só simuladas (sem chave da Apple/Google ou --dry)` : ''}.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
