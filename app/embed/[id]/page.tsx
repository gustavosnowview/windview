import { Suspense } from 'react';
import type React from 'react';
import type { Metadata } from 'next';
import { Arrow } from '@/components/bits';
import { compassOf } from '@/lib/conditions';
import { windColor } from '@/lib/scene';
import { getSpot, SITE_URL, SPOTS } from '@/lib/spots';
import { getDict } from '@/lib/i18n/dict';
import { embedDict } from '@/lib/i18n/embed';
import { deg, kn, metres, num } from '@/lib/i18n/format';
import { href } from '@/lib/i18n/locales';
import { getSpotForecast } from '@/lib/weather';
import { Box, FullLink, Logo, NotFoundBox, readOptions } from '../parts';

// The widget partner sites embed: /embed/<spot>?lang=pt|en|…&theme=light|dark.
// The shell is built per spot; the numbers stream in at request time, like the spot page, so they
// always show the current hour. Unknown ids are sent by proxy.ts to ../nao-encontrado with a 404.
export function generateStaticParams() {
  return SPOTS.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: PageProps<'/embed/[id]'>): Promise<Metadata> {
  const r = getSpot((await params).id);
  return { title: r ? `${r.name} · WindView` : 'WindView' };
}

export default function EmbedPage({ params, searchParams }: PageProps<'/embed/[id]'>) {
  return (
    <Suspense fallback={<div className="wv wv-loading" aria-busy="true" />}>
      <Widget params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Widget({ params, searchParams }: Pick<PageProps<'/embed/[id]'>, 'params' | 'searchParams'>) {
  const { id } = await params;
  const q = await searchParams;
  const { lang, theme } = readOptions(q.lang, q.theme);
  if (!getSpot(id)) return <NotFoundBox lang={lang} theme={theme} />;
  const e = embedDict(lang);
  const t = getDict(lang);

  const data = await getSpotForecast(id);
  const spot = getSpot(id)!;
  const full = `${SITE_URL}${href(lang, { kind: 'spot', id })}`;
  if (!data) {
    return (
      <Box lang={lang} theme={theme} className="wv-msg">
        <Logo />
        <p><b>{spot.name}</b><br />{t.detail.unavailable}</p>
        <FullLink href={full} label={e.full} />
      </Box>
    );
  }

  const r = data.view;
  const color = windColor(r.wind);
  const wave = r.wave == null ? null : r.wave < 0.3 ? t.detail.flat : r.period ? `${metres(lang, r.wave)} · ${Math.round(r.period)} s` : metres(lang, r.wave);

  return (
    <Box lang={lang} theme={theme} style={{ '--wc': color } as React.CSSProperties}>
      <header className="wv-head">
        <div className="wv-title">
          <h1>{spot.name}</h1>
          <span>{t.detail.nowTitle}</span>
        </div>
        <Logo />
      </header>
      <div className="wv-main">
        <div className="wv-wind">
          <span className="wv-kn num">{Math.round(r.wind)}<small>{t.common.kn}</small></span>
          <span className="wv-dir">
            <span className="wv-arrow" title={deg(r.dir)}><Arrow dir={r.dir} size={22} /></span>
            <span>
              <b>{t.scene.windFrom(t.compassFull[compassOf(r.dir)])}</b>
              <span className="num">{t.detail.gusts(kn(lang, r.gust))}</span>
            </span>
          </span>
        </div>
        {(wave || r.tide) && (
          <dl className="wv-stats">
            {wave && (
              <div><dt>{t.card.waves}</dt><dd className="num">{wave}</dd></div>
            )}
            {r.tide && (
              <div>
                <dt>{t.card.tide}</dt>
                <dd><span aria-hidden="true">{r.tide.rising ? '↑' : '↓'}</span> {r.tide.rising ? t.detail.tideRising : t.detail.tideFalling} <span className="num">{num(lang, r.tide.now, 1)} m</span></dd>
              </div>
            )}
          </dl>
        )}
      </div>
      <footer className="wv-foot">
        <span className="num">{e.at(r.time.slice(11, 16))}</span>
        <FullLink href={full} label={e.full} />
      </footer>
    </Box>
  );
}

