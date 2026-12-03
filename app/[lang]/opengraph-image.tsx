import { ImageResponse } from 'next/og';
import { WIND_SCALE } from '@/lib/scene';
import { getDict } from '@/lib/i18n/dict';
import { isLocale } from '@/lib/i18n/locales';

// Preview image for shared links (WhatsApp, Instagram, X…) of the home and list pages.
export const alt = 'WindView';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = getDict(isLocale(lang) ? lang : 'en');
  const rest = t.meta.siteTitle.replace(/^WindView\s*[:：]\s*/, '');
  const tagline = rest.charAt(0).toUpperCase() + rest.slice(1);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, color: '#fff', background: 'linear-gradient(150deg, #1B7F9E 0%, #0C3A4A 70%, #061318 100%)' }}>
        <div style={{ display: 'flex', fontSize: 92, fontWeight: 800, letterSpacing: -2 }}>
          Wind<span style={{ color: '#FF6E3A' }}>View</span>
        </div>
        <div style={{ display: 'flex', fontSize: 50, lineHeight: 1.15, maxWidth: 980 }}>{tagline}</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {WIND_SCALE.map((b) => <div key={b.key} style={{ flex: 1, height: 18, borderRadius: 6, background: b.color }} />)}
        </div>
      </div>
    ),
    size,
  );
}
