import { Suspense } from 'react';
import type { Metadata } from 'next';
import SpotBrowser from '@/components/SpotBrowser';
import { Podium, WindLegend } from '@/components/bits';
import Updated from '@/components/Updated';
import { best } from '@/lib/conditions';
import { getDict } from '@/lib/i18n/dict';
import type { Locale } from '@/lib/i18n/locales';
import { alternates } from '@/lib/i18n/server';
import { getViews } from '@/lib/weather';
import type { ContinentId } from '@/lib/types';

export function continentMetadata(lang: Locale, id: ContinentId): Metadata {
  const t = getDict(lang);
  const name = t.continents[id];
  return {
    title: t.meta.continentTitle(name),
    description: t.meta.continentDescription(name),
    alternates: alternates(lang, { kind: 'continent', id }),
  };
}

export default function ContinentView({ lang, id }: { lang: Locale; id: ContinentId }) {
  return (
    <Suspense fallback={<div className="wrap loading">{getDict(lang).common.loadingSpots}</div>}>
      <Continent lang={lang} id={id} />
    </Suspense>
  );
}

async function Continent({ lang, id }: { lang: Locale; id: ContinentId }) {
  const t = getDict(lang);
  const { fetchedAt, views } = await getViews();
  const list = views.filter((r) => r.cont === id);
  const n = new Set(list.map((r) => r.cc)).size;
  const top = best(list, 3);
  return (
    <>
      <section className="wrap block">
        <div>
          <div className="eyebrow">{t.continent.eyebrow}</div>
          <h1>{t.continents[id]}</h1>
          <p className="lede">{t.continent.lede(list.length, `${n} ${t.common.countries(n)}`)}</p>
          <p className="note" style={{ marginTop: 6 }}><Updated at={fetchedAt} lang={lang} /></p>
        </div>
        {top.length > 0 && (<><div className="head"><h2>{t.continent.bestNow}</h2></div><Podium list={top} lang={lang} /></>)}
      </section>
      <section className="wrap" aria-label={t.continents[id]}>
        <div style={{ paddingTop: 18 }}><WindLegend lang={lang} /></div>
        <SpotBrowser spots={list} />
      </section>
    </>
  );
}
