'use client';
// "Weather updated …" shown in the visitor's own time zone and language.
import { getDict } from '@/lib/i18n/dict';
import { LOCALE_TAG, type Locale } from '@/lib/i18n/locales';

export default function Updated({ at, lang }: { at: string; lang: Locale }) {
  const d = new Date(at).toLocaleString(LOCALE_TAG[lang], {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
  });
  // Server and browser may sit in different time zones; the browser's value is the one we want.
  return <span className="num" suppressHydrationWarning>{getDict(lang).updated(d)}</span>;
}
