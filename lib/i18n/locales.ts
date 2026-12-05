// Languages, localized URL words, and the mapping between public URLs and internal routes.
// Shared by the proxy, server components and client components (no server-only imports here).
import type { ContinentId } from '../types';

export const LOCALES = ['pt', 'en', 'es', 'fr', 'de', 'it', 'ja'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const isLocale = (s: string): s is Locale => (LOCALES as readonly string[]).includes(s);

/** Name of each language in that language, for the switcher. */
export const LOCALE_NAMES: Record<Locale, string> = {
  pt: 'Português', en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch', it: 'Italiano', ja: '日本語',
};
/** BCP 47 tag used for <html lang>, Intl formatting and hreflang. */
export const LOCALE_TAG: Record<Locale, string> = {
  pt: 'pt-BR', en: 'en', es: 'es', fr: 'fr', de: 'de', it: 'it', ja: 'ja',
};
export const OG_LOCALE: Record<Locale, string> = {
  pt: 'pt_BR', en: 'en_US', es: 'es_ES', fr: 'fr_FR', de: 'de_DE', it: 'it_IT', ja: 'ja_JP',
};

type Words = { spot: string; search: string; favorites: string; advertise: string; account: string; privacy: string; terms: string; continents: Record<ContinentId, string> };

/** Localized URL words. The app/[lang]/[section] routes match these directly. */
export const WORDS: Record<Locale, Words> = {
  pt: { spot: 'spot', search: 'busca', favorites: 'favoritas', advertise: 'anuncie', account: 'conta', privacy: 'privacidade', terms: 'termos',
    continents: { sul: 'america-do-sul', norte: 'america-do-norte', europa: 'europa', asia: 'asia', oceania: 'oceania', africa: 'africa' } },
  en: { spot: 'spot', search: 'search', favorites: 'favorites', advertise: 'advertise', account: 'account', privacy: 'privacy', terms: 'terms',
    continents: { sul: 'south-america', norte: 'north-america', europa: 'europe', asia: 'asia', oceania: 'oceania', africa: 'africa' } },
  es: { spot: 'spot', search: 'buscar', favorites: 'favoritas', advertise: 'anunciate', account: 'cuenta', privacy: 'privacidad', terms: 'terminos',
    continents: { sul: 'america-del-sur', norte: 'america-del-norte', europa: 'europa', asia: 'asia', oceania: 'oceania', africa: 'africa' } },
  fr: { spot: 'spot', search: 'recherche', favorites: 'favoris', advertise: 'publicite', account: 'compte', privacy: 'confidentialite', terms: 'conditions',
    continents: { sul: 'amerique-du-sud', norte: 'amerique-du-nord', europa: 'europe', asia: 'asie', oceania: 'oceanie', africa: 'afrique' } },
  de: { spot: 'spot', search: 'suche', favorites: 'favoriten', advertise: 'werben', account: 'konto', privacy: 'datenschutz', terms: 'nutzungsbedingungen',
    continents: { sul: 'suedamerika', norte: 'nordamerika', europa: 'europa', asia: 'asien', oceania: 'ozeanien', africa: 'afrika' } },
  it: { spot: 'spot', search: 'cerca', favorites: 'preferiti', advertise: 'pubblicita', account: 'account', privacy: 'privacy', terms: 'termini',
    continents: { sul: 'america-del-sud', norte: 'america-del-nord', europa: 'europa', asia: 'asia', oceania: 'oceania', africa: 'africa' } },
  ja: { spot: 'spot', search: 'search', favorites: 'favorites', advertise: 'advertise', account: 'account', privacy: 'privacy', terms: 'terms',
    continents: { sul: 'south-america', norte: 'north-america', europa: 'europe', asia: 'asia', oceania: 'oceania', africa: 'africa' } },
};

export const CONTINENT_IDS: ContinentId[] = ['sul', 'norte', 'europa', 'asia', 'oceania', 'africa'];

/** A page, independent of language. */
export type PageRef =
  | { kind: 'home' }
  | { kind: 'continent'; id: ContinentId }
  | { kind: 'spot'; id: string }
  | { kind: 'search' }
  | { kind: 'favorites' }
  | { kind: 'advertise' }
  | { kind: 'account' }
  | { kind: 'privacy' }
  | { kind: 'terms' };

/** Public (localized) URL path for a page. */
export function href(lang: Locale, page: PageRef): string {
  const w = WORDS[lang];
  switch (page.kind) {
    case 'home': return `/${lang}`;
    case 'continent': return `/${lang}/${w.continents[page.id]}`;
    case 'spot': return `/${lang}/${w.spot}/${page.id}`;
    case 'search': return `/${lang}/${w.search}`;
    case 'favorites': return `/${lang}/${w.favorites}`;
    case 'advertise': return `/${lang}/${w.advertise}`;
    case 'account': return `/${lang}/${w.account}`;
    case 'privacy': return `/${lang}/${w.privacy}`;
    case 'terms': return `/${lang}/${w.terms}`;
  }
}

/**
 * Reads a public URL path. Returns the language and page, or null when it is not a page of this site.
 * `spotExists` lets callers reject unknown spot ids.
 */
export function parsePublic(pathname: string, spotExists?: (id: string) => boolean): { lang: Locale; page: PageRef } | null {
  const parts = pathname.split('/').filter(Boolean);
  const [l, a, b, ...rest] = parts;
  if (!l || !isLocale(l) || rest.length) return null;
  const w = WORDS[l];
  if (!a) return { lang: l, page: { kind: 'home' } };
  if (!b) {
    if (a === w.search) return { lang: l, page: { kind: 'search' } };
    if (a === w.favorites) return { lang: l, page: { kind: 'favorites' } };
    if (a === w.advertise) return { lang: l, page: { kind: 'advertise' } };
    if (a === w.account) return { lang: l, page: { kind: 'account' } };
    if (a === w.privacy) return { lang: l, page: { kind: 'privacy' } };
    if (a === w.terms) return { lang: l, page: { kind: 'terms' } };
    const id = CONTINENT_IDS.find((c) => w.continents[c] === a);
    return id ? { lang: l, page: { kind: 'continent', id } } : null;
  }
  if (a === w.spot && (!spotExists || spotExists(b))) return { lang: l, page: { kind: 'spot', id: b } };
  return null;
}

/**
 * Picks a language for a visitor: saved choice, then browser languages (Accept-Language), then country.
 */
const COUNTRY_LANG: Record<string, Locale> = {
  BR: 'pt', PT: 'pt', AO: 'pt', MZ: 'pt',
  ES: 'es', AR: 'es', CL: 'es', MX: 'es', CO: 'es', PE: 'es', UY: 'es', VE: 'es', EC: 'es', BO: 'es', PY: 'es', CR: 'es', GT: 'es', DO: 'es', PA: 'es',
  FR: 'fr', BE: 'fr', MC: 'fr', LU: 'fr', MA: 'fr', TN: 'fr', SN: 'fr', CI: 'fr',
  DE: 'de', AT: 'de', LI: 'de',
  IT: 'it', SM: 'it', VA: 'it',
  JP: 'ja',
};
export function pickLocale(opts: { cookie?: string | null; acceptLanguage?: string | null; country?: string | null }): Locale {
  if (opts.cookie && isLocale(opts.cookie)) return opts.cookie;
  const ranked = (opts.acceptLanguage || '')
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      return { base: tag.toLowerCase().split('-')[0], q: q ? Number(q.slice(2)) || 0 : 1 };
    })
    .filter((x) => x.base && x.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { base } of ranked) if (isLocale(base)) return base;
  const byCountry = opts.country ? COUNTRY_LANG[opts.country.toUpperCase()] : undefined;
  return byCountry || DEFAULT_LOCALE;
}

export const LANG_COOKIE = 'wv-lang';
