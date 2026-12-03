import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/spots';
import { href, LOCALES } from '@/lib/i18n/locales';

export default function robots(): MetadataRoute.Robots {
  const private_ = LOCALES.flatMap((l) => [href(l, { kind: 'search' }), href(l, { kind: 'favorites' })]);
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', ...private_] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
