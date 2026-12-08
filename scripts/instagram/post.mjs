#!/usr/bin/env node
// WindView's Instagram robot (@windviewapp). Builds a post from the live forecast and publishes it.
//
//   node scripts/instagram/post.mjs reel      reel: windiest spots right now + Brazil's peak today
//   node scripts/instagram/post.mjs weekend   carousel: windy weekend in Brazil and the world
//   node scripts/instagram/post.mjs explainer the next of the posts that explain WindView
//                                             (assets/instagram-explainers, one per run, in order;
//                                             the private bucket remembers how many went out)
//
// Flags:
//   --local   only render the files into instagram/out (no upload, no posting; no secrets needed)
//   --dry     render and upload the media to Supabase Storage, print the caption, but do not post
//
// Production runs in .github/workflows/instagram.yml with these repository secrets:
//   SUPABASE_SECRET_KEY  stores the media (public bucket "instagram") and the token (private bucket)
//   IG_ACCESS_TOKEN      Instagram API token for @windviewapp (Instagram API with Instagram Login).
//                        It lasts 60 days; the robot refreshes it every week and keeps the fresh one
//                        in Supabase Storage, so the secret only has to be set once (or replaced).
// Instagram needs media at a public URL: JPEG for images, MP4 (H.264) for reels.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { ROOT, SB_URL, loadData, worldNow, brazilToday, weekend, brDate, nextWeekend, label, longEn, reelCaption, weekendCaption } from './content.mjs';
import { weekendImage, reelRenderer, REEL } from './render.mjs';

const sharp = createRequire(path.join(ROOT, 'package.json'))('sharp');
const KIND = process.argv[2];
const LOCAL = process.argv.includes('--local');
const DRY = process.argv.includes('--dry');
const OUT = path.join(ROOT, 'instagram/out');
const IG = 'https://graph.instagram.com/v23.0';
const SB_SECRET = process.env.SUPABASE_SECRET_KEY || '';
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

// ---------- Supabase Storage
const sbHeaders = (extra = {}) => ({ apikey: SB_SECRET, ...(SB_SECRET.startsWith('eyJ') ? { Authorization: `Bearer ${SB_SECRET}` } : {}), ...extra });
async function ensureBucket(id, isPublic) {
  const res = await fetch(`${SB_URL}/storage/v1/bucket`, { method: 'POST', headers: sbHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ id, name: id, public: isPublic }) });
  if (!res.ok) { const t = await res.text(); if (!/exist|duplicate/i.test(t)) throw new Error(`bucket ${id}: ${res.status} ${t.slice(0, 160)}`); }
}
async function upload(bucket, key, body, type) {
  const res = await fetch(`${SB_URL}/storage/v1/object/${bucket}/${key}`, { method: 'POST', headers: sbHeaders({ 'Content-Type': type, 'x-upsert': 'true', 'cache-control': 'max-age=31536000' }), body });
  if (!res.ok) throw new Error(`upload ${key}: ${res.status} ${(await res.text()).slice(0, 160)}`);
  return `${SB_URL}/storage/v1/object/public/${bucket}/${key}`;
}
async function readPrivate(key) {
  const res = await fetch(`${SB_URL}/storage/v1/object/instagram-private/${key}`, { headers: sbHeaders() });
  return res.ok ? res.json() : null;
}

// ---------- Instagram token (kept fresh in the private bucket)
async function token() {
  const env = process.env.IG_ACCESS_TOKEN || '';
  let saved = await readPrivate('token.json');
  if (env && (!saved || saved.seed !== env)) saved = { token: env, seed: env, refreshedAt: 0 }; // secret set or replaced
  if (!saved?.token) throw new Error('missing IG_ACCESS_TOKEN');
  if (Date.now() - saved.refreshedAt > 7 * 864e5) {
    const res = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(saved.token)}`);
    const j = await res.json();
    if (j.access_token) { saved = { ...saved, token: j.access_token, refreshedAt: Date.now() }; log('token refreshed'); }
    else log('token refresh skipped:', j.error?.message || res.status); // e.g. token younger than 24 h
    await upload('instagram-private', 'token.json', JSON.stringify(saved), 'application/json');
  }
  return saved.token;
}

// ---------- Instagram API
async function ig(method, endpoint, params, tok) {
  const q = new URLSearchParams({ ...params, access_token: tok });
  const res = await fetch(`${IG}/${endpoint}${method === 'GET' ? `?${q}` : ''}`, method === 'GET' ? {} : { method, body: q });
  const j = await res.json();
  if (!res.ok || j.error) throw new Error(`Instagram ${endpoint}: ${j.error?.message || res.status}`);
  return j;
}
async function waitReady(id, tok) {
  for (let i = 0; i < 60; i++) {
    const { status_code: s } = await ig('GET', id, { fields: 'status_code' }, tok);
    if (s === 'FINISHED') return;
    if (s === 'ERROR' || s === 'EXPIRED') throw new Error(`Instagram media ${id}: ${s}`);
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error(`Instagram media ${id}: still processing after 5 min`);
}
async function publish(media, caption) {
  const tok = await token();
  const { user_id: uid, username } = await ig('GET', 'me', { fields: 'user_id,username' }, tok);
  let creation;
  if (media.video) {
    creation = (await ig('POST', `${uid}/media`, { media_type: 'REELS', video_url: media.video, caption, share_to_feed: 'true' }, tok)).id;
  } else if (media.images.length > 1) {
    const children = [];
    for (const url of media.images) children.push((await ig('POST', `${uid}/media`, { image_url: url, is_carousel_item: 'true' }, tok)).id);
    for (const c of children) await waitReady(c, tok);
    creation = (await ig('POST', `${uid}/media`, { media_type: 'CAROUSEL', children: children.join(','), caption }, tok)).id;
  } else {
    creation = (await ig('POST', `${uid}/media`, { image_url: media.images[0], caption }, tok)).id;
  }
  await waitReady(creation, tok);
  const { id } = await ig('POST', `${uid}/media_publish`, { creation_id: creation }, tok);
  log(`published on @${username}: media ${id}`);
}

// ---------- Encoding
const run = (cmd, args) => new Promise((ok, fail) => {
  const p = spawn(cmd, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  let err = '';
  p.stderr.on('data', (d) => { err += d; });
  p.on('error', fail);
  p.on('close', (code) => (code === 0 ? ok() : fail(new Error(`${cmd} exit ${code}: ${err.slice(-400)}`))));
});
const jpeg = (buf) => sharp(buf).jpeg({ quality: 90, mozjpeg: true }).toBuffer();

async function renderReel(stamp, data) {
  const today = brDate().iso;
  const world = worldNow(data), brazil = brazilToday(data);
  if (world.length < 3 || brazil.length < 3) throw new Error(`not enough spots (world ${world.length}, Brazil ${brazil.length})`);
  const draw = await reelRenderer({ world, brazil, dateLabel: label(today), spotsCount: data.spots.length });
  const dir = path.join(OUT, `frames-${stamp}`);
  await mkdir(dir, { recursive: true });
  const n = REEL.FPS * REEL.DUR;
  for (let i = 0; i < n; i++) await writeFile(path.join(dir, `f${String(i).padStart(4, '0')}.png`), await draw(i / REEL.FPS));
  log(`rendered ${n} frames`);
  const mp4 = path.join(OUT, `reel-${stamp}.mp4`);
  try {
    // Silent stereo track: some players treat a reel without audio as broken.
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(REEL.FPS), '-i', path.join(dir, 'f%04d.png'),
      '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
      '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', mp4]);
  } catch (e) {
    if (!LOCAL || e.code !== 'ENOENT') throw e;
    log('ffmpeg not installed: kept the frames only (local preview)');
    return { files: [], caption: reelCaption(world, brazil, today), preview: dir };
  }
  await rm(dir, { recursive: true, force: true });
  return { files: [{ file: mp4, type: 'video/mp4' }], caption: reelCaption(world, brazil, today) };
}

async function renderWeekend(stamp, data) {
  const today = brDate().iso, { sat, sun } = nextWeekend(today);
  const top = weekend(data, sat, sun);
  if (top.brazil.length < 3 || top.world.length < 3) throw new Error('not enough windy spots this weekend');
  const kicker = `${label(sat).slice(0, 3)} ${+sat.slice(8)} · ${label(sun).slice(0, 3)} ${+sun.slice(8)} ${label(sun).slice(4, 7)}`;
  const sub = `Daytime peak wind · forecast from ${longEn(today).replace(/^(\w{3})\w*/, '$1')}`;
  const files = [];
  for (const [rows, title, name] of [[top.brazil, 'Windy weekend in Brazil', 'brazil'], [top.world, 'Windy weekend around the world', 'world']]) {
    const file = path.join(OUT, `weekend-${stamp}-${name}.jpg`);
    await writeFile(file, await jpeg(await weekendImage(rows, { title, kicker, sub })));
    files.push({ file, type: 'image/jpeg' });
  }
  return { files, caption: weekendCaption(top, sat, sun, today) };
}

// Fixed images made by scripts/instagram/explainers.mjs, captions in posts.json.
const EXPLAIN_DIR = path.join(ROOT, 'assets/instagram-explainers');
async function renderExplainer() {
  const posts = JSON.parse(await readFile(path.join(EXPLAIN_DIR, 'posts.json'), 'utf8'));
  const done = LOCAL || !SB_SECRET ? 0 : (await readPrivate('explainers.json'))?.done ?? 0;
  if (done >= posts.length) { log(`all ${posts.length} explainer posts are out; nothing to do`); process.exit(0); }
  const p = posts[done];
  log(`explainer ${done + 1} of ${posts.length}: ${p.image}`);
  return { files: [{ file: path.join(EXPLAIN_DIR, p.image), type: 'image/jpeg' }], caption: p.caption, index: done + 1 };
}

// ---------- Main
const RENDER = { reel: renderReel, weekend: renderWeekend, explainer: renderExplainer };
if (!RENDER[KIND]) { console.error('usage: post.mjs reel|weekend|explainer [--local|--dry]'); process.exit(2); }
await mkdir(OUT, { recursive: true });
const stamp = new Date().toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
const out = await RENDER[KIND](stamp, await loadData());
await writeFile(path.join(OUT, `${KIND}-${stamp}.txt`), out.caption);
log(`${KIND} ready:`, out.files.map((f) => path.relative(ROOT, f.file)).join(', ') || out.preview);
console.log('\n' + out.caption + '\n');
if (LOCAL) process.exit(0);

if (!SB_SECRET) throw new Error('missing SUPABASE_SECRET_KEY');
await ensureBucket('instagram', true);
await ensureBucket('instagram-private', false);
const urls = [];
for (const f of out.files) urls.push(await upload('instagram', `${KIND}/${path.basename(f.file)}`, await readFile(f.file), f.type));
log('uploaded:', urls.join(' '));
if (DRY) { log('dry run: not posted'); process.exit(0); }
await publish(KIND === 'reel' ? { video: urls[0] } : { images: urls }, out.caption);
if (KIND === 'explainer') await upload('instagram-private', 'explainers.json', JSON.stringify({ done: out.index, at: new Date().toISOString() }), 'application/json');
