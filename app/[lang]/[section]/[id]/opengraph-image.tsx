import { ImageResponse } from 'next/og';
import { compassOf } from '@/lib/conditions';
import { windColor } from '@/lib/scene';
import { getSpot } from '@/lib/spots';
import { getDict } from '@/lib/i18n/dict';
import { countryName } from '@/lib/i18n/format';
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
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 64, color: '#fff', background: `linear-gradient(150deg, ${bg} 0%, #0A1E26 100%)` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', fontSize: 44, fontWeight: 800 }}>Wind<span style={{ color: '#FF6E3A' }}>View</span></div>
          {v && <div style={{ display: 'flex', fontSize: 30, background: 'rgba(0,0,0,.3)', padding: '8px 22px', borderRadius: 999 }}>{v.time.slice(11, 16)}</div>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 84, fontWeight: 800, lineHeight: 1 }}>{spot?.name ?? 'WindView'}</div>
          {spot && <div style={{ display: 'flex', fontSize: 36, opacity: 0.85, marginTop: 10 }}>{countryName(lang, spot)}{spot.area ? ` · ${spot.area}` : ''}</div>}
        </div>
        {v ? (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 28 }}>
            <div style={{ display: 'flex', fontSize: 150, fontWeight: 800, lineHeight: 0.85 }}>{Math.round(v.wind)}</div>
            <div style={{ display: 'flex', flexDirection: 'column', fontSize: 40, paddingBottom: 6 }}>
              <span>{t.common.kn} · {t.scene.windFrom(t.compassFull[compassOf(v.dir)])}</span>
              <span style={{ opacity: 0.85 }}>{t.detail.gusts(`${Math.round(v.gust)} ${t.common.kn}`)}</span>
            </div>
          </div>
        ) : <div style={{ display: 'flex', fontSize: 40 }}>{t.meta.siteTitle}</div>}
      </div>
    ),
    size,
  );
}
