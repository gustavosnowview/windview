// Draws the Instagram images and reel frames with next/og (Satori + resvg), in the site's look:
// Archivo fonts, sea-blue gradient, wind colors from lib/scene.ts, flags from public/flags.
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from './content.mjs';

const require = createRequire(path.join(ROOT, 'package.json'));
const { ImageResponse } = require('next/dist/compiled/@vercel/og/index.node.js');
const h = require('react').createElement;

const O = '#FF6E3A';
const BG = 'linear-gradient(165deg, #1B7F9E 0%, #0C3A4A 55%, #061318 100%)';
// Same bands as WIND_SCALE in lib/scene.ts.
const SCALE = [[0, '#6B7C8F'], [8, '#2F80C8'], [12, '#139C9A'], [16, '#1F9D55'], [22, '#C98B00'], [28, '#DC5F23'], [35, '#C0284A']];
const col = (kn) => SCALE.filter(([f]) => kn >= f).pop()[1];
const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const compass = (deg) => COMPASS[Math.round(deg / 45) % 8];
const div = (style, ...kids) => h('div', { style: { display: 'flex', ...style } }, ...kids);
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const short = (name) => name.replace(/ \(.*\)$/, '').replace(' – ', ' · ');
const hhmm = (t) => t.slice(11, 16);

let fontsP;
const fonts = () => (fontsP ??= Promise.all([
  readFile(path.join(ROOT, 'assets/fonts/archivo-condensed-800.ttf')),
  readFile(path.join(ROOT, 'assets/fonts/archivo-500.ttf')),
]).then(([d, t]) => [{ name: 'D', data: d, weight: 800, style: 'normal' }, { name: 'T', data: t, weight: 500, style: 'normal' }]));

const flagCache = new Map();
async function flags(ccs) {
  for (const cc of ccs) if (!flagCache.has(cc)) {
    flagCache.set(cc, 'data:image/svg+xml;base64,' + (await readFile(path.join(ROOT, `public/flags/${cc.toLowerCase()}.svg`))).toString('base64'));
  }
  return (cc) => flagCache.get(cc);
}

const mark = (s) => h('svg', { width: s, height: s, viewBox: '0 0 34 32' },
  h('path', { d: 'M4 12C7 5 17 1.5 28 4c-6 2-11 6-14 12z', fill: O }),
  h('path', { d: 'M14 16 22 29', stroke: '#fff', strokeWidth: 1.4, fill: 'none' }),
  h('path', { d: 'M2 27q4-3 8 0t8 0 8 0 6 0', stroke: '#fff', strokeWidth: 2.2, fill: 'none', strokeLinecap: 'round' }));
const logo = (s) => div({ alignItems: 'center', gap: s * 0.25 }, mark(s * 1.1), div({ fontFamily: 'D', fontSize: s, color: '#fff' }, 'Wind', h('span', { style: { color: O } }, 'View')));

async function png(el, width, height) {
  return Buffer.from(await new ImageResponse(el, { width, height, fonts: await fonts() }).arrayBuffer());
}

// ---------- Feed image (1080x1350): weekend ranking
export async function weekendImage(rows, { title, kicker, sub }) {
  const flag = await flags(rows.map((r) => r.cc));
  const items = rows.map((r, i) => div({ alignItems: 'center', gap: 22, padding: '20px 26px', background: 'rgba(6,19,24,.45)', borderRadius: 22, border: '1px solid rgba(255,255,255,.08)' },
    div({ fontFamily: 'D', fontSize: 50, color: O, width: 40 }, String(i + 1)),
    h('img', { src: flag(r.cc), width: 62, height: 46, style: { borderRadius: 6 } }),
    div({ flexDirection: 'column', flexGrow: 1, width: 400 },
      div({ fontFamily: 'D', fontSize: 40, lineHeight: 1.1 }, short(r.name)),
      div({ fontFamily: 'T', fontSize: 25, color: '#AFC3CB', marginTop: 4 }, r.country)),
    ...[['SAT', r.sat.wind], ['SUN', r.sun.wind]].map(([day, kn]) => div({ flexDirection: 'column', alignItems: 'center', width: 118, padding: '10px 0', borderRadius: 16, background: col(kn) },
      div({ fontFamily: 'T', fontSize: 20, opacity: 0.9 }, day), div({ fontFamily: 'D', fontSize: 44, lineHeight: 1 }, String(kn)), div({ fontFamily: 'T', fontSize: 18, opacity: 0.9 }, 'knots')))));
  return png(div({ width: '100%', height: '100%', flexDirection: 'column', padding: '70px 70px 60px', background: BG, color: '#fff' },
    div({ fontFamily: 'T', fontSize: 30, color: O, letterSpacing: 4 }, kicker),
    div({ fontFamily: 'D', fontSize: 92, lineHeight: 1.02, marginTop: 14 }, title),
    div({ fontFamily: 'T', fontSize: 28, color: '#D5E2E8', marginTop: 18 }, sub),
    div({ flexDirection: 'column', gap: 16, marginTop: 40 }, ...items),
    div({ justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 28, borderTop: '2px solid rgba(255,255,255,.15)' },
      logo(44), div({ fontFamily: 'T', fontSize: 28, color: '#D5E2E8' }, 'Full forecast: link in bio'))), 1080, 1350);
}

// ---------- Reel (1080x1920): world right now, then Brazil today. Content stays clear of the
// right-hand buttons and the caption area at the bottom that Instagram draws over reels.
export const REEL = { W: 1080, H: 1920, FPS: 24, DUR: 16 };
const SWAP = 7.4, BR0 = 8.1, CTA = 12.8;
const LANES = Array.from({ length: 26 }, (_, i) => ({ y: 40 + i * 72 + ((i * 37) % 30), len: 140 + ((i * 53) % 260), v: 380 + ((i * 97) % 420), off: (i * 211) % REEL.W, op: 0.06 + ((i * 13) % 10) / 100 }));
const streaks = (t) => h('svg', { width: REEL.W, height: REEL.H, viewBox: `0 0 ${REEL.W} ${REEL.H}`, style: { position: 'absolute', left: 0, top: 0 } },
  ...LANES.map((l) => { const x = ((l.off + l.v * t) % (REEL.W + l.len)) - l.len; return h('path', { d: `M${x} ${l.y}h${l.len}`, stroke: '#fff', strokeWidth: 3, strokeLinecap: 'round', opacity: l.op }); }));

export async function reelRenderer({ world, brazil, dateLabel, spotsCount }) {
  const flag = await flags(['BR', ...world.map((r) => r.cc), ...brazil.map((r) => r.cc)]);
  const card = (r, i, t, t0, out) => {
    const p = ease((t - t0 - i * 0.8) / 0.55), n = Math.round(r.wind * ease((t - t0 - i * 0.8 - 0.15) / 0.8));
    return div({ alignItems: 'center', gap: 20, padding: '22px 26px', borderRadius: 28, background: 'rgba(6,19,24,.55)', border: '2px solid rgba(255,255,255,.10)', opacity: p * (1 - out), transform: `translateX(${(1 - p) * 520 - out * 700}px)` },
      div({ fontFamily: 'D', fontSize: 70, color: O, width: 46 }, String(i + 1)),
      h('img', { src: flag(r.cc), width: 76, height: 56, style: { borderRadius: 8 } }),
      div({ flexDirection: 'column', flexGrow: 1, width: 360 },
        div({ fontFamily: 'D', fontSize: 50, lineHeight: 1.05, color: '#fff' }, short(r.name)),
        div({ fontFamily: 'T', fontSize: 28, color: '#AFC3CB', marginTop: 6 }, r.peak ? `${r.country} · peak at ${hhmm(r.time)}` : `${r.country} · ${hhmm(r.time)} local`)),
      div({ flexDirection: 'column', alignItems: 'center', width: 168, padding: '12px 0', borderRadius: 22, background: col(r.wind) },
        div({ fontFamily: 'D', fontSize: 80, lineHeight: 1, color: '#fff' }, String(n)),
        div({ fontFamily: 'T', fontSize: 26, color: '#fff', opacity: 0.92 }, `knots · ${compass(r.dir)}`)));
  };
  const frame = (t) => {
    const a = ease(t / 0.8), cta = ease((t - CTA) / 0.7), out = ease((t - SWAP) / 0.5), isBr = t >= SWAP + 0.5, sub = ease((t - SWAP - 0.5) / 0.5);
    return div({ width: '100%', height: '100%', position: 'relative', flexDirection: 'column', padding: '110px 150px 0 60px', background: BG },
      streaks(t),
      div({ opacity: a, transform: `translateY(${(1 - a) * -40}px)` }, logo(70)),
      div({ flexDirection: 'column', marginTop: 56, opacity: a },
        div({ fontFamily: 'T', fontSize: 36, color: O, letterSpacing: 6 }, `${isBr ? 'TODAY’S PEAK WIND' : 'LIVE FORECAST'} · ${dateLabel}`),
        div({ fontFamily: 'D', fontSize: 136, lineHeight: 0.95, color: '#fff', marginTop: 14 }, 'Windiest spots'),
        isBr
          ? div({ alignItems: 'center', gap: 26, opacity: sub }, h('img', { src: flag('BR'), width: 110, height: 80, style: { borderRadius: 10 } }), div({ fontFamily: 'D', fontSize: 136, lineHeight: 0.95, color: O }, 'in Brazil'))
          : div({ fontFamily: 'D', fontSize: 136, lineHeight: 0.95, color: O, opacity: 1 - out }, 'right now')),
      isBr
        ? div({ flexDirection: 'column', gap: 20, marginTop: 56 }, ...brazil.map((r, i) => card(r, i, t, BR0, 0)))
        : div({ flexDirection: 'column', gap: 20, marginTop: 56 }, ...world.map((r, i) => card(r, i, t, 1.6, out))),
      div({ flexDirection: 'column', alignItems: 'center', marginTop: 60, opacity: cta, transform: `translateY(${(1 - cta) * 40}px)` },
        div({ fontFamily: 'D', fontSize: 64, color: '#fff' }, `${spotsCount} spots · hour by hour`),
        div({ fontFamily: 'T', fontSize: 38, color: '#D5E2E8', marginTop: 10 }, 'Link in bio · windview.vercel.app')));
  };
  return (t) => png(frame(t), REEL.W, REEL.H);
}
