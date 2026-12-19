'use client';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { CONTINENTS } from '@/lib/spots';
import { href, LANG_COOKIE, LOCALE_NAMES, LOCALES, parsePublic, type Locale } from '@/lib/i18n/locales';
import { useFavorites } from './favorites';
import { useDict, useLang } from './I18n';
import { AccountButton } from './account/Hooks';
import { InstagramIcon } from './Share';
import { INSTAGRAM } from '@/lib/contact';

export default function SiteHeader({ counts }: { counts: Record<string, number> }) {
  const lang = useLang();
  const t = useDict();
  const pathname = usePathname();
  const favs = useFavorites();
  const cur = (target: string) => (pathname === target ? 'page' : undefined);
  const favHref = href(lang, { kind: 'favorites' });
  return (
    <header className="top">
      <div className="wrap">
        <div className="bar">
          <Link className="brand" href={href(lang, { kind: 'home' })} aria-label={t.nav.home}>
            <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
              <path d="M4 12C7 5 17 1.5 28 4c-6 2-11 6-14 12z" fill="var(--accent)" />
              <path d="M14 16 22 29" stroke="var(--ink)" strokeWidth="1.4" fill="none" />
              <path d="M2 27q4-3 8 0t8 0 8 0 6 0" stroke="var(--ink)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            </svg>
            <b>Wind<span>View</span></b>
          </Link>
          <SearchBox />
          <a className="hdr-insta" href={`https://www.instagram.com/${INSTAGRAM}/`} target="_blank" rel="noopener" aria-label={t.footer.follow} title={`@${INSTAGRAM}`}>
            <InstagramIcon size={18} />
          </a>
          <LanguagePicker />
          <AccountButton />
        </div>
        <nav className="rail" aria-label={t.nav.continentsAria}>
          <Link href={href(lang, { kind: 'home' })} aria-current={cur(href(lang, { kind: 'home' }))}>{t.nav.overview}</Link>
          {CONTINENTS.map((c) => {
            const h = href(lang, { kind: 'continent', id: c.id });
            return (
              <Link key={c.id} href={h} aria-current={cur(h)}>
                {t.continents[c.id]}<span className="ct">{counts[c.id] || 0}</span>
              </Link>
            );
          })}
          <Link href={favHref} aria-current={cur(favHref)}>
            ★ {t.nav.favorites}<span className="ct" suppressHydrationWarning>{favs.length}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

function SearchBox() {
  const lang = useLang();
  const t = useDict().nav;
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const searchPath = href(lang, { kind: 'search' });
  const current = pathname === searchPath ? params.get('q') || '' : '';
  const [q, setQ] = useState(current);
  // Keep the box in sync when the URL's query changes (back button, leaving search).
  const [synced, setSynced] = useState(current);
  if (synced !== current) { setSynced(current); setQ(current); }
  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => { e.preventDefault(); const v = q.trim(); if (v) router.push(`${searchPath}?q=${encodeURIComponent(v)}`); }}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input
        id="q" type="search" placeholder={t.searchPlaceholder} autoComplete="off" aria-label={t.searchPlaceholder}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          const v = e.target.value.trim();
          if (v.length < 2) return;
          const url = `${searchPath}?q=${encodeURIComponent(v)}`;
          // First keystroke from another page adds a history entry; later ones just update the results.
          if (pathname === searchPath) router.replace(url, { scroll: false }); else router.push(url);
        }}
      />
    </form>
  );
}

/** Switches to the same page in another language and remembers the choice for next visits. */
function LanguagePicker() {
  const lang = useLang();
  const t = useDict().nav;
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const change = (next: Locale) => {
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    const page = parsePublic(pathname)?.page ?? { kind: 'home' as const };
    const qs = params.toString();
    router.push(href(next, page) + (qs ? `?${qs}` : ''));
  };
  return (
    <label className="lang">
      <span className="sr-only">{t.language}</span>
      <select aria-label={t.language} value={lang} onChange={(e) => change(e.target.value as Locale)}>
        {LOCALES.map((l) => <option key={l} value={l} lang={l}>{LOCALE_NAMES[l]}</option>)}
      </select>
    </label>
  );
}
