import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import ContinentView, { continentMetadata } from '@/components/views/ContinentView';
import SearchResults from '@/components/views/SearchResults';
import AdvertiseView, { advertiseMetadata } from '@/components/views/AdvertiseView';
import FavoritesList from '@/components/views/FavoritesList';
import AccountView from '@/components/account/AccountView';
import LegalView from '@/components/views/LegalView';
import { accountDict } from '@/lib/i18n/account';
import { getDict } from '@/lib/i18n/dict';
import { CONTINENT_IDS, parsePublic, WORDS, type Locale, type PageRef } from '@/lib/i18n/locales';
import { getLang } from '@/lib/i18n/server';

// One segment under the language, in that language's words:
//   /en/europe, /de/suedamerika (continents) · /en/search, /fr/recherche · /en/favorites, /it/preferiti
// The routes match the public URLs directly, so client-side navigation stays fast.
export async function generateStaticParams({ params }: { params: { lang: string } }) {
  const w = WORDS[params.lang as Locale];
  if (!w) return [];
  return [...CONTINENT_IDS.map((c) => w.continents[c]), w.search, w.favorites, w.advertise, w.account, w.privacy, w.terms].map((section) => ({ section }));
}

async function resolve(params: PageProps<'/[lang]/[section]'>['params']): Promise<{ lang: Locale; page: PageRef } | null> {
  const lang = await getLang();
  const { section } = await params;
  return parsePublic(`/${lang}/${section}`);
}

export async function generateMetadata({ params }: PageProps<'/[lang]/[section]'>): Promise<Metadata> {
  const hit = await resolve(params);
  if (!hit) return {};
  const t = getDict(hit.lang).meta;
  if (hit.page.kind === 'continent') return continentMetadata(hit.lang, hit.page.id);
  if (hit.page.kind === 'search') return { title: t.searchTitle, robots: { index: false } };
  if (hit.page.kind === 'advertise') return advertiseMetadata(hit.lang);
  const a = accountDict(hit.lang).meta;
  if (hit.page.kind === 'account') return { title: a.account, robots: { index: false } };
  if (hit.page.kind === 'privacy') return { title: a.privacy };
  if (hit.page.kind === 'terms') return { title: a.terms };
  return { title: t.favoritesTitle, robots: { index: false } };
}

export default async function SectionPage({ params }: PageProps<'/[lang]/[section]'>) {
  const hit = await resolve(params);
  if (!hit || hit.page.kind === 'home' || hit.page.kind === 'spot') notFound();
  const { lang, page } = hit;
  const t = getDict(lang);

  if (page.kind === 'continent') return <ContinentView lang={lang} id={page.id} />;
  if (page.kind === 'advertise') return <AdvertiseView lang={lang} />;
  if (page.kind === 'account') return <AccountView />;
  if (page.kind === 'privacy' || page.kind === 'terms') return <LegalView lang={lang} kind={page.kind} />;

  if (page.kind === 'search') {
    return (
      <Suspense fallback={<div className="wrap loading">{t.common.searching}</div>}>
        <SearchResults />
      </Suspense>
    );
  }

  return (
    <>
      <section className="wrap block">
        <div>
          <div className="eyebrow">{t.favorites.eyebrow}</div>
          <h1>{t.favorites.title}</h1>
          <p className="lede">{t.favorites.lede}</p>
        </div>
      </section>
      <section className="wrap">
        <Suspense fallback={<div className="loading">{t.common.loading}</div>}>
          <FavoritesList />
        </Suspense>
      </section>
    </>
  );
}
