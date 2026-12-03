import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import SpotPageView, { spotMetadata } from '@/components/views/SpotDetail';
import { SPOTS } from '@/lib/spots';
import { WORDS, type Locale } from '@/lib/i18n/locales';
import { getLang } from '@/lib/i18n/server';

// Spot pages: /pt/spot/x, /en/spot/x… Every spot is built ahead of time as a shell; the conditions
// stream in at request time so they always show the current hour.
export async function generateStaticParams({ params }: { params: { lang: string } }) {
  const w = WORDS[params.lang as Locale];
  if (!w) return [];
  return SPOTS.map((r) => ({ section: w.spot, id: r.id }));
}

async function resolve(params: PageProps<'/[lang]/[section]/[id]'>['params']) {
  const lang = await getLang();
  const { section, id } = await params;
  return section === WORDS[lang].spot ? { lang, id } : null;
}

export async function generateMetadata({ params }: PageProps<'/[lang]/[section]/[id]'>): Promise<Metadata> {
  const hit = await resolve(params);
  return hit ? spotMetadata(hit.lang, hit.id) : {};
}

export default async function SpotPage({ params }: PageProps<'/[lang]/[section]/[id]'>) {
  const hit = await resolve(params);
  if (!hit) notFound();
  return <SpotPageView lang={hit.lang} id={hit.id} />;
}
