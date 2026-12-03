import type { MetadataRoute } from 'next';
import { CONTINENTS, SPOTS, SITE_URL } from '@/lib/spots';
import { href, LOCALE_TAG, LOCALES, type PageRef } from '@/lib/i18n/locales';

// Every page in every language, each listing its translations so search engines can pick the right one.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: PageRef[] = [
    { kind: 'home' },
    { kind: 'advertise' },
    ...CONTINENTS.map((c) => ({ kind: 'continent' as const, id: c.id })),
    ...SPOTS.map((r) => ({ kind: 'spot' as const, id: r.id })),
  ];
  return pages.flatMap((page) => {
    const languages = Object.fromEntries(LOCALES.map((l) => [LOCALE_TAG[l], `${SITE_URL}${href(l, page)}`]));
    const priority = page.kind === 'home' ? 1 : page.kind === 'continent' ? 0.8 : 0.6;
    return LOCALES.map((l) => ({
      url: `${SITE_URL}${href(l, page)}`,
      changeFrequency: 'hourly' as const,
      priority,
      alternates: { languages },
    }));
  });
}
