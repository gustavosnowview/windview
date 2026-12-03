import { ImageResponse } from 'next/og';
import { OgLogo, ogFonts } from '@/lib/og-logo';
import { compassOf } from '@/lib/conditions';
import { windColor } from '@/lib/scene';
import { getSpot } from '@/lib/spots';
import { getDict } from '@/lib/i18n/dict';
import { isLocale } from '@/lib/i18n/locales';
import { getSpotForecast } from '@/lib/weather';

// Preview image when a spot page is shared: the wind at the moment the link is opened by the app
// that builds the preview (WhatsApp keeps that first picture).
export const alt = 'WindView';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang: l, id } = await params;
  const lang = isLocale(l) ? l : 'en';
  const t = getDict(lang);
  const spot = getSpot(id);
  const data = spot ? await getSpotForecast(id).catch(() => null) : null;
  const v = data?.view;
  const bg = v ? windColor(v.wind) : '#1B7F9E';
  // Everything centered and kept in the middle third: chat apps crop the sides of the picture.
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, color: '#fff', textAlign: 'center', fontFamily: 'Archivo', background: `linear-gradient(150deg, ${bg} 0%, #0A1E26 100%)` }}>
        <OgLogo size={50} />
        <div style={{ display: 'flex', fontFamily: 'Archivo Display', fontWeight: 800, fontSize: 96, lineHeight: 1 }}>{spot?.name ?? 'WindView'}</div>
        {v ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
              <span style={{ fontFamily: 'Archivo Display', fontWeight: 800, fontSize: 170, lineHeight: 0.9 }}>{Math.round(v.wind)}</span>
              <span style={{ fontSize: 48 }}>{t.common.kn}</span>
            </div>
            <div style={{ display: 'flex', fontSize: 40, opacity: 0.9 }}>{t.scene.windFrom(t.compassFull[compassOf(v.dir)])}</div>
          </div>
        ) : null}
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
