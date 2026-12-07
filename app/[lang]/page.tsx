import Link from 'next/link';
import { HomeBanner } from '@/components/account/Hooks';
import { Suspense } from 'react';
import { Podium } from '@/components/bits';
import Updated from '@/components/Updated';
import { best } from '@/lib/conditions';
import { CONTINENTS, SITE_URL } from '@/lib/spots';
import { ShareWhatsApp } from '@/components/Share';
import { getDict } from '@/lib/i18n/dict';
import { kn, num } from '@/lib/i18n/format';
import { href, type Locale } from '@/lib/i18n/locales';
import { getLang } from '@/lib/i18n/server';
import { getViews } from '@/lib/weather';
import { INSTAGRAM } from '@/lib/contact';

/** Start of the "moderate" band in the wind legend: enough for a wing, a foil or a big kite. */
const WINDY_KN = 12;

const Swell = () => (
  <svg className="ridge" width="150" height="80" viewBox="0 0 150 80" aria-hidden="true">
    <path d="M0 50q19-22 37 0t38 0 37 0 38 0V80H0z" fill="currentColor" />
    <path d="M96 6c12-4 30-2 44 6-12-1-24 2-32 10z" fill="currentColor" />
  </svg>
);

export default async function Home() {
  const lang = await getLang();
  return (
    <Suspense fallback={<div className="wrap loading">{getDict(lang).common.loadingSpots}</div>}>
      <Overview lang={lang} />
    </Suspense>
  );
}

async function Overview({ lang }: { lang: Locale }) {
  const t = getDict(lang);
  const { fetchedAt, views } = await getViews();
  const countries = new Set(views.map((r) => r.cc)).size;

  return (
    <>
      <HomeBanner />
      {/* Tells Google the site's name is "WindView" (the name shown above the result) and links the Instagram profile. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([
          { '@context': 'https://schema.org', '@type': 'WebSite', name: 'WindView', alternateName: 'windviewapp.com', url: `${SITE_URL}/`, inLanguage: lang },
          { '@context': 'https://schema.org', '@type': 'Organization', name: 'WindView', url: `${SITE_URL}/`, logo: `${SITE_URL}/icons/icon-512.png`, sameAs: [`https://www.instagram.com/${INSTAGRAM}/`] },
        ]) }}
      />
      <section className="wrap block">
        <div>
          <div className="eyebrow">{t.home.eyebrow(num(lang, views.length), countries)}</div>
          <h1>{t.home.title}</h1>
          <p className="lede">{t.home.lede}</p>
          <p className="note" style={{ marginTop: 6 }}><Updated at={fetchedAt} lang={lang} /></p>
          <div style={{ marginTop: 10 }}><ShareWhatsApp quiet label={t.share.invite} text={t.share.home(`${SITE_URL}${href(lang, { kind: 'home' })}`)} /></div>
        </div>
        <div className="conts">
          {CONTINENTS.map((c) => {
            const list = views.filter((r) => r.cont === c.id);
            const n = new Set(list.map((r) => r.cc)).size;
            // Any hour, day or night: "with 12+ knots" is a fact, not a judgement of the conditions.
            const windy = list.filter((r) => r.wind >= WINDY_KN).length;
            const top = best(list, 1)[0];
            // At night best() is empty (nobody rides in the dark), so show where it blows hardest.
            const windiest = top ? null : list.reduce<(typeof list)[number] | null>((m, r) => (!m || r.wind > m.wind ? r : m), null);
            const max = list.reduce((m, r) => Math.max(m, r.wind), 0);
            return (
              <Link className="cont" href={href(lang, { kind: 'continent', id: c.id })} key={c.id}>
                <Swell />
                <div>
                  <div className={`hemi ${windy ? 'on' : 'off'}`}>{windy ? '● ' : '○ '}{t.home.windyNow(windy, String(WINDY_KN))}</div>
                  <h3>{t.continents[c.id]}</h3>
                </div>
                <div className="meta">
                  <span><b>{list.length}</b> {t.common.spots(list.length)}</span>
                  <span><b>{n}</b> {t.common.countries(n)}</span>
                  <span>{t.home.upTo(kn(lang, max))}</span>
                </div>
                <div className="best">
                  {top ? (<>{t.home.bestNow}<strong>{top.name}</strong><span>{kn(lang, top.wind)} · {t.home.score(top.score)}</span></>)
                    : windiest ? (<>{t.home.windiestNow}<strong>{windiest.name}</strong><span>{kn(lang, windiest.wind)}</span></>) : t.home.noneNow}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="wrap block" style={{ paddingBottom: 48 }}>
        <div className="head">
          <div><div className="eyebrow">{t.home.rankingEyebrow}</div><h2>{t.home.rankingTitle}</h2></div>
          <p>{t.home.rankingNote}</p>
        </div>
        <Podium list={best(views, 3)} lang={lang} />
      </section>
    </>
  );
}
