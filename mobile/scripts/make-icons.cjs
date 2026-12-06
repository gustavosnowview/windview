// Regenerates the app icon and splash images of both native projects from assets/icon-only.png
// (the WindView symbol on its dark-teal gradient, same as the Instagram profile picture).
// Run from mobile/:  node scripts/make-icons.cjs   (uses sharp from the site's node_modules).
const path = require('node:path');
const fs = require('node:fs');
const sharp = require(path.join(__dirname, '../../node_modules/sharp'));

const SRC = path.join(__dirname, '../assets/icon-only.png');
const BG = '#061318';
const MARK = (px) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="-1 -1 34 34">
  <path d="M4 12C7 5 17 1.5 28 4c-6 2-11 6-14 12z" fill="#FF6E3A"/>
  <path d="M14 16 22 29" stroke="#fff" stroke-width="1.4" fill="none"/>
  <path d="M2 27q4-3 8 0t8 0 8 0 6 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`);

const icon = (px) => sharp(SRC).resize(px, px).flatten({ background: BG }).png();
const round = (px) => icon(px).composite([{ input: Buffer.from(`<svg width="${px}" height="${px}"><circle cx="${px / 2}" cy="${px / 2}" r="${px / 2}"/></svg>`), blend: 'dest-in' }]).png();
const splash = (w, h) => {
  const m = Math.round(Math.min(w, h) * 0.17);
  return sharp({ create: { width: w, height: h, channels: 3, background: BG } })
    .composite([{ input: MARK(m), left: Math.round((w - m) / 2), top: Math.round((h - m) / 2) }]).png();
};
const dims = async (f) => { const m = await sharp(f).metadata(); return [m.width, m.height]; };

(async () => {
  // iOS: one 1024 icon (no transparency allowed) and the launch image.
  const ios = 'ios/App/App/Assets.xcassets';
  await icon(1024).toFile(`${ios}/AppIcon.appiconset/AppIcon-512@2x.png`);
  for (const f of fs.readdirSync(`${ios}/Splash.imageset`).filter((n) => n.endsWith('.png'))) {
    const p = `${ios}/Splash.imageset/${f}`; const [w, h] = await dims(p); await splash(w, h).toFile(p + '.tmp'); fs.renameSync(p + '.tmp', p);
  }
  // Android: legacy, round and adaptive (foreground fills the 108dp layer; the mark stays in the safe zone).
  const res = 'android/app/src/main/res';
  const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, k] of Object.entries(D)) {
    await icon(48 * k).toFile(`${res}/mipmap-${d}/ic_launcher.png`);
    await round(48 * k).toFile(`${res}/mipmap-${d}/ic_launcher_round.png`);
    await icon(108 * k).toFile(`${res}/mipmap-${d}/ic_launcher_foreground.png`);
  }
  for (const dir of fs.readdirSync(res).filter((n) => n.startsWith('drawable'))) {
    const p = `${res}/${dir}/splash.png`;
    if (fs.existsSync(p)) { const [w, h] = await dims(p); await splash(w, h).toFile(p + '.tmp'); fs.renameSync(p + '.tmp', p); }
  }
  const bgXml = `${res}/values/ic_launcher_background.xml`;
  if (fs.existsSync(bgXml)) fs.writeFileSync(bgXml, fs.readFileSync(bgXml, 'utf8').replace(/#[0-9A-Fa-f]{6}/, '#0C1E26'));
  console.log('icons and splash updated');
})();
