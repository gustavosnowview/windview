// The WindView mark (kite over a wave) and wordmark for link-preview images (next/og), drawn with the
// same font as the site (Archivo, condensed, extra bold), in white for dark backgrounds.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const FONT_DIR = path.join(process.cwd(), 'assets/fonts');

/** Fonts for ImageResponse: "Archivo Display" (condensed 800) for the logo and headings, "Archivo" for text. */
export async function ogFonts() {
  const [display, text] = await Promise.all([
    readFile(path.join(FONT_DIR, 'archivo-condensed-800.ttf')),
    readFile(path.join(FONT_DIR, 'archivo-500.ttf')),
  ]);
  return [
    { name: 'Archivo Display', data: display, weight: 800 as const, style: 'normal' as const },
    { name: 'Archivo', data: text, weight: 500 as const, style: 'normal' as const },
  ];
}

export function OgLogo({ size }: { size: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.3 }}>
      <svg width={size * 1.1} height={size * 1.1} viewBox="0 0 32 32">
        <path d="M4 12C7 5 17 1.5 28 4c-6 2-11 6-14 12z" fill="#FF6E3A" />
        <path d="M14 16 22 29" stroke="#fff" strokeWidth="1.4" fill="none" />
        <path d="M2 27q4-3 8 0t8 0 8 0 6 0" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ display: 'flex', fontFamily: 'Archivo Display', fontWeight: 800, fontSize: size, letterSpacing: size * 0.01, color: '#fff' }}>
        Wind<span style={{ color: '#FF6E3A' }}>View</span>
      </div>
    </div>
  );
}
