import type React from 'react';
import { SITE_URL } from '@/lib/spots';
import { embedDict } from '@/lib/i18n/embed';
import { isLocale, LOCALE_TAG, type Locale } from '@/lib/i18n/locales';

// Pieces shared by the widget (app/embed/[id]) and its "spot not found" page.

export type Theme = 'light' | 'dark' | undefined;

/** ?lang= and ?theme= (or the matching path words) → language (default pt) and forced theme, if any. */
export function readOptions(lang?: string | string[], theme?: string | string[]): { lang: Locale; theme: Theme } {
  const l = Array.isArray(lang) ? lang[0] : lang;
  const th = Array.isArray(theme) ? theme[0] : theme;
  return { lang: l && isLocale(l) ? l : 'pt', theme: th === 'light' || th === 'dark' ? th : undefined };
}

export function Box({ lang, theme, className = '', style, children }: { lang: Locale; theme: Theme; className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return (
    <div className={`wv ${className}`} lang={LOCALE_TAG[lang]} data-theme={theme} style={style}>
      {children}
    </div>
  );
}

export function FullLink({ href: to, label }: { href: string; label: string }) {
  return (
    <a className="wv-full" href={to} target="_blank" rel="noopener">
      {label}
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
    </a>
  );
}

/** The WindView mark and wordmark, as in the site header; opens the site in a new tab. */
export function Logo() {
  return (
    <a className="wv-brand" href={SITE_URL} target="_blank" rel="noopener" aria-label="WindView">
      <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M4 12C7 5 17 1.5 28 4c-6 2-11 6-14 12z" fill="var(--accent)" />
        <path d="M14 16 22 29" stroke="var(--ink)" strokeWidth="1.4" fill="none" />
        <path d="M2 27q4-3 8 0t8 0 8 0 6 0" stroke="var(--ink)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </svg>
      <b>Wind<span>View</span></b>
    </a>
  );
}

export function NotFoundBox({ lang, theme }: { lang: Locale; theme: Theme }) {
  const e = embedDict(lang);
  return (
    <Box lang={lang} theme={theme} className="wv-msg">
      <Logo />
      <p><b>{e.notFound}</b><br />{e.notFoundLede}</p>
    </Box>
  );
}
