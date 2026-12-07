import { NextResponse, type NextRequest } from 'next/server';
import spots from '@/data/spots.json';
import { href, isLocale, LANG_COOKIE, parsePublic, pickLocale, type Locale } from '@/lib/i18n/locales';

// Every page lives under a language, in that language's words: /pt/europa, /en/europe, /de/spot/x…
//  1. Valid localized URLs pass straight through (the app/[lang] routes match them directly).
//  2. "/" is redirected to the visitor's language: saved choice → browser language → country
//     (Vercel geo header) → English.
//  3. Anything else gets a real 404 (pages stream, so notFound() inside them can't set the status).
const SPOT_IDS = new Set((spots as { id: string }[]).map((r) => r.id));
const exists = (id: string) => SPOT_IDS.has(id);

function visitorLocale(request: NextRequest): Locale {
  return pickLocale({
    cookie: request.cookies.get(LANG_COOKIE)?.value,
    acceptLanguage: request.headers.get('accept-language'),
    country: request.headers.get('x-vercel-ip-country'),
  });
}

// The old Vercel addresses send visitors (and search engines) to the real domain, same path.
const OLD_HOSTS = new Set(['windview.vercel.app', 'kiteview-six.vercel.app']);
const CANONICAL_HOST = 'windviewapp.com';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (OLD_HOSTS.has(request.headers.get('host') ?? '')) {
    return NextResponse.redirect(`https://${CANONICAL_HOST}${pathname}${request.nextUrl.search}`, 308);
  }
  // Widget for partner sites (app/embed, no language prefix). Unknown spots are served the small
  // "spot not found" box with a 404 (app/embed/nao-encontrado, one static page per language and theme).
  const embed = pathname.match(/^\/embed\/([^/]+)$/);
  if (embed) {
    if (exists(embed[1])) return NextResponse.next();
    const q = request.nextUrl.searchParams;
    const lang = isLocale(q.get('lang') ?? '') ? q.get('lang') : 'pt';
    const theme = q.get('theme') === 'light' || q.get('theme') === 'dark' ? q.get('theme') : 'auto';
    const url = request.nextUrl.clone();
    url.pathname = `/embed/nao-encontrado/${lang}/${theme}`;
    url.search = '';
    return NextResponse.rewrite(url, { status: 404 });
  }
  if (parsePublic(pathname, exists)) return NextResponse.next();
  // Link-preview images of a valid page (app/[lang]/…/opengraph-image.tsx).
  const og = pathname.match(/^(.*)\/opengraph-image$/);
  if (og && (og[1] === '' || parsePublic(og[1], exists))) return NextResponse.next();

  const parts = pathname.split('/').filter(Boolean);
  const hasLocale = Boolean(parts[0] && isLocale(parts[0]));
  const lang = hasLocale ? (parts[0] as Locale) : visitorLocale(request);

  if (parts.length === 0) {
    const url = request.nextUrl.clone();
    url.pathname = href(lang, { kind: 'home' });
    // "/" depends on who is asking, so it must not be cached as permanent.
    return NextResponse.redirect(url, 307);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${lang}/nao-encontrado`;
  return NextResponse.rewrite(url, { status: 404 });
}

export const config = {
  // Everything except API routes, Next.js internals and files with an extension (images, icons, sitemap…).
  matcher: ['/((?!api/|_next/|.*\\.[a-z0-9]+$).*)'],
};
