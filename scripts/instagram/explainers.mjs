#!/usr/bin/env node
// The five posts that explain WindView on Instagram (1080×1350, English, like SnowView's series):
// what it is, who it is for, how the forecast works, what a spot page shows, and wind alerts.
// Drawn as HTML and photographed with headless Chrome.
//
//   node scripts/instagram/explainers.mjs [output folder]     (default: instagram/explicativos)
//
// Post 3 uses today's real forecast at Preá (the windiest daylight hour and how far the models
// were apart); post 4 is a screenshot of the live spot page. Captions: instagram/explicativos/legendas.txt
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import os from 'node:os';
import { ROOT, loadData } from './content.mjs';

const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'instagram/explicativos'));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const font = (f) => pathToFileURL(path.join(ROOT, 'assets/fonts', f)).href;
const O = '#FF6E3A';

const MARK = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 32 32"><path d="M4 12C7 5 17 1.5 28 4c-6 2-11 6-14 12z" fill="${O}"/><path d="M14 16 22 29" stroke="#fff" stroke-width="1.4" fill="none"/><path d="M2 27q4-3 8 0t8 0 8 0 6 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;

const page = (body) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:D;src:url(${font('archivo-condensed-800.ttf')})}
@font-face{font-family:T;src:url(${font('archivo-500.ttf')})}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{background:linear-gradient(165deg,#1B7F9E 0%,#0C3A4A 52%,#061318 100%);color:#fff;font-family:T,system-ui,sans-serif;position:relative}
.pad{position:absolute;inset:0;padding:78px 80px 70px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:14px;font-family:D;font-size:44px}
.brand span,.o{color:${O}}
.eyebrow{font-family:Menlo,monospace;font-size:24px;letter-spacing:.14em;text-transform:uppercase;color:${O}}
h1{font-family:D;font-weight:800;line-height:.98;letter-spacing:-.005em}
.muted{color:#AFC3CB}
.mono{font-family:Menlo,monospace}
.card{background:rgba(6,19,24,.55);border:1px solid rgba(255,255,255,.14);border-radius:18px}
.foot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-family:Menlo,monospace;font-size:24px;color:#AFC3CB}
.foot b{color:#fff;font-weight:600}
</style></head><body>${body}</body></html>`;

const brand = `<div class="brand">${MARK(56)}<div>Wind<span>View</span></div></div>`;
const foot = `<div class="foot"><b>windviewapp.com</b><span>@windviewapp</span></div>`;

// 1 · What it is
function whatItIs(spots) {
  const by = (c) => spots.filter((s) => s.cont === c).length;
  const countries = new Set(spots.map((s) => s.cc)).size;
  const conts = [['Europe', by('europa')], ['South America', by('sul')], ['N. America & Caribbean', by('norte')], ['Africa', by('africa')], ['Asia', by('asia')], ['Oceania', by('oceania')]];
  const stat = (n, l) => `<div class="card" style="padding:20px 22px"><div style="font-family:D;font-size:64px;line-height:1">${n}</div><div class="muted" style="font-size:23px;margin-top:6px">${l}</div></div>`;
  return page(`<div class="pad">${brand}
    <div style="margin-top:110px" class="eyebrow">Meet WindView</div>
    <h1 style="font-size:138px;margin-top:20px">Where’s the wind<br><span class="o">right now?</span></h1>
    <p class="muted" style="font-size:34px;line-height:1.35;margin-top:30px;max-width:880px">Live wind, gusts, waves and tide at kitesurf, windsurf and wingfoil spots around the world. Free.</p>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:50px">
      ${stat(spots.length, 'spots')}${stat(countries, 'countries')}${stat(4, 'weather models')}${stat(7, 'languages')}
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:22px">
      ${conts.map(([n, c]) => `<div class="card" style="padding:10px 16px;font-size:22px;border-radius:999px">${n} <b class="mono" style="color:${O}">${c}</b></div>`).join('')}
    </div>
    ${foot}</div>`);
}

// 2 · Who it is for
function whoFor() {
  const rows = [
    ['Locals', 'Know if today’s session is on before you leave home.'],
    ['Travelers', 'Compare spots and pick the windy week for your trip.'],
    ['Learning?', 'See gusts, direction and the kite size for your weight.'],
    ['Schools & shops', 'Put the live forecast of your spot on your own website.'],
  ];
  return page(`<div class="pad">${brand}
    <div style="margin-top:90px" class="eyebrow">Who it’s for</div>
    <h1 style="font-size:124px;margin-top:20px">Made for riders<br>who <span class="o">chase wind.</span></h1>
    <div style="display:flex;gap:12px;margin-top:34px">
      ${['Kitesurf', 'Windsurf', 'Wingfoil'].map((s) => `<div style="background:${O};color:#061318;font-family:D;font-size:34px;padding:8px 22px;border-radius:999px">${s}</div>`).join('')}
    </div>
    <div style="display:grid;gap:14px;margin-top:46px">
      ${rows.map(([a, b]) => `<div class="card" style="padding:24px 28px;display:grid;grid-template-columns:270px 1fr;gap:18px;align-items:center"><div style="font-family:D;font-size:42px">${a}</div><div style="font-size:29px;line-height:1.3" class="muted">${b}</div></div>`).join('')}
    </div>
    ${foot}</div>`);
}

/** Today's windiest daylight hour at a spot, with the lowest and highest model at that hour. */
function peakToday(f) {
  const nowLocal = new Date(Date.now() + f.off * 1000).toISOString().slice(0, 10);
  const t0 = new Date(f.t0 + ':00Z').getTime();
  let best = null;
  f.w.forEach((w, i) => {
    const t = new Date(t0 + i * 3600e3).toISOString();
    if (t.slice(0, 10) !== nowLocal || !f.dy[i]) return;
    if (!best || w > best.w) best = { w, g: f.g[i], lo: f.wl?.[i] ?? w, hi: f.wh?.[i] ?? w, hour: t.slice(11, 16) };
  });
  return best;
}

// 3 · How the forecast works
function models(name, country, p) {
  const box = (l, v, c = '#fff') => `<div><div class="muted" style="font-size:23px">${l}</div><div style="font-family:D;font-size:66px;line-height:1.05;color:${c}">${v}</div></div>`;
  return page(`<div class="pad">${brand}
    <div style="margin-top:70px" class="eyebrow">How WindView forecasts</div>
    <h1 style="font-size:116px;margin-top:18px">One model<br>can be wrong.<br><span class="o">So we use four.</span></h1>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:44px">
      ${[['ECMWF', 'Europe'], ['GFS', 'USA'], ['UKMO', 'UK'], ['Météo-France', 'France']].map(([m, c]) => `<div class="card" style="padding:18px 18px"><div style="font-family:D;font-size:34px">${m}</div><div class="muted" style="font-size:21px">${c}</div></div>`).join('')}
    </div>
    <p style="font-size:30px;line-height:1.4;margin-top:30px">For every hour we take the <b>middle value</b> of the four and show the <b>range</b> when they disagree. Updated 4 times a day.</p>
    ${p ? `<div class="card" style="margin-top:32px;padding:26px 30px">
      <div class="muted mono" style="font-size:20px;letter-spacing:.08em;text-transform:uppercase">Example · ${name}, ${country} · today ${p.hour}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1.2fr;gap:12px;margin-top:14px">
        ${box('WindView', `${Math.round(p.w)} kn`, O)}${box('Gusts', `${Math.round(p.g)} kn`)}${box('The 4 models said', `${Math.round(p.lo)}–${Math.round(p.hi)} kn`)}
      </div></div>` : ''}
    ${foot}</div>`);
}

// 4 · What a spot page shows (screenshot of the live page)
function spotPage(shot) {
  const items = ['Wind and gusts, hour by hour', 'Is the direction good for this spot?', 'Suggested kite size', 'Waves and tide: high and low', 'WindView score, 0 to 100', 'The next days at a glance'];
  return page(`<div class="pad">${brand}
    <div style="margin-top:60px" class="eyebrow">Every spot, one screen</div>
    <h1 style="font-size:104px;margin-top:16px">All you need<br><span class="o">before you rig.</span></h1>
    <div style="display:grid;grid-template-columns:440px 1fr;gap:40px;margin-top:40px;align-items:start">
      <div style="border:10px solid #0B1A20;border-radius:46px;overflow:hidden;height:690px;box-shadow:0 30px 60px rgba(0,0,0,.45)"><img src="${pathToFileURL(shot).href}" style="width:100%;display:block"></div>
      <div style="display:grid;gap:16px;margin-top:8px">
        ${items.map((t) => `<div style="display:grid;grid-template-columns:40px 1fr;gap:12px;font-size:31px;line-height:1.25"><span style="color:${O};font-family:D">✓</span><span>${t}</span></div>`).join('')}
      </div>
    </div>
    ${foot}</div>`);
}

// 5 · Wind alerts
function alerts() {
  return page(`<div class="pad">${brand}
    <div style="margin-top:80px" class="eyebrow">Wind alerts</div>
    <h1 style="font-size:132px;margin-top:18px">Never miss<br>a <span class="o">windy day.</span></h1>
    <p class="muted" style="font-size:32px;line-height:1.38;margin-top:28px;max-width:880px">Pick your spots and the wind you need. We let you know when the forecast gets there: once a day per spot at most, never at night.</p>
    <div style="margin:80px auto 0;width:800px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.22);border-radius:34px;padding:26px 28px;display:grid;grid-template-columns:80px 1fr;gap:20px;align-items:center">
      <div style="width:80px;height:80px;border-radius:19px;background:#0C1E26;display:flex;align-items:center;justify-content:center">${MARK(56)}</div>
      <div><div style="display:flex;justify-content:space-between;font-size:22px" class="muted"><span style="font-weight:700;color:#fff">WindView</span><span>now</span></div>
        <div style="font-size:30px;font-weight:700;margin-top:4px">💨 Preá: 23 kn today</div>
        <div style="font-size:26px;line-height:1.3;margin-top:2px">From 12:00 to 18:00, gusts up to 29 kn. Your alert: 18+ kn.</div></div>
    </div>
    <p class="muted" style="text-align:center;font-size:24px;margin-top:34px">Set yours on windviewapp.com · iPhone &amp; Android app coming soon</p>
    ${foot}</div>`);
}

function chrome(args) {
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--allow-file-access-from-files', ...args], { stdio: 'ignore' });
}

async function shoot(name, html, tmp) {
  const file = path.join(tmp, `${name}.html`);
  await writeFile(file, html);
  const out = path.join(OUT, `${name}.png`);
  chrome(['--virtual-time-budget=8000', '--window-size=1080,1350', `--screenshot=${out}`, pathToFileURL(file).href]);
  console.log('ok', out);
}

await mkdir(OUT, { recursive: true });
const tmp = await mkdtemp(path.join(os.tmpdir(), 'wv-explain-'));
try {
  const { spots, forecast } = await loadData();
  const prea = spots.find((s) => s.id === 'prea');
  // The live spot page on a phone, dark theme, for post 4.
  const shot = path.join(tmp, 'spot.png');
  chrome(['--force-dark-mode', '--virtual-time-budget=15000', '--window-size=500,1700', `--screenshot=${shot}`, 'https://windviewapp.com/en/spot/prea']);
  await shoot('1-what-is-windview', whatItIs(spots), tmp);
  await shoot('2-who-its-for', whoFor(), tmp);
  await shoot('3-four-models', models(prea.name, 'Brazil', peakToday(forecast.prea)), tmp);
  await shoot('4-spot-page', spotPage(shot), tmp);
  await shoot('5-wind-alerts', alerts(), tmp);
} finally {
  await rm(tmp, { recursive: true, force: true });
}
