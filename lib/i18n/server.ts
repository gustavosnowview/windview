import { lang as langParam } from 'next/root-params';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { href, isLocale, LOCALE_TAG, LOCALES, type Locale, type PageRef } from './locales';

/** Language of the current request, from the [lang] root segment. */
export async function getLang(): Promise<Locale> {
  const l = await langParam();
  // undefined outside app/[lang] (the app/embed widget has its own root layout)
  if (!l || !isLocale(l)) notFound();
  return l;
}

/** Canonical URL plus hreflang links to the same page in every language (x-default = English). */
export function alternates(lang: Locale, page: PageRef): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[LOCALE_TAG[l]] = href(l, page);
  languages['x-default'] = href('en', page);
  return { canonical: href(lang, page), languages };
}
