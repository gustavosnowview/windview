import type { Metadata, Viewport } from 'next';
import { Archivo, JetBrains_Mono, Noto_Sans_JP } from 'next/font/google';
import { Suspense } from 'react';
import SiteHeader from '@/components/SiteHeader';
import { LangProvider } from '@/components/I18n';
import { SPOTS, SITE_URL } from '@/lib/spots';
import { INSTAGRAM } from '@/lib/contact';
import { InstagramIcon } from '@/components/Share';
import { SignInHost } from '@/components/account/SignIn';
import { FavNudge } from '@/components/account/Hooks';
import NativeShell from '@/components/NativeShell';
import { accountDict } from '@/lib/i18n/account';
import { getDict } from '@/lib/i18n/dict';
import { href, LOCALE_TAG, LOCALES, OG_LOCALE } from '@/lib/i18n/locales';
import Link from 'next/link';
import { alternates, getLang } from '@/lib/i18n/server';
import '../globals.css';

const archivo = Archivo({ variable: '--font-archivo', subsets: ['latin', 'latin-ext'], axes: ['wdth'] });
const mono = JetBrains_Mono({ variable: '--font-mono', subsets: ['latin'], weight: ['400', '600'] });
// Japanese text falls back to Noto Sans JP; preload: false keeps it off other languages' critical path.
const jp = Noto_Sans_JP({ variable: '--font-jp', weight: ['400', '700', '800'], preload: false });

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = getDict(lang).meta;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.siteTitle, template: '%s · WindView' },
    description: t.siteDescription,
    alternates: alternates(lang, { kind: 'home' }),
    openGraph: { type: 'website', locale: OG_LOCALE[lang], siteName: 'WindView' },
  };
}

export const viewport: Viewport = {
  // Lets the iPhone app (and installed site) draw under the notch; header and footer pad for it.
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#0C1E26' },
  ],
};

const counts: Record<string, number> = {};
SPOTS.forEach((r) => { counts[r.cont] = (counts[r.cont] || 0) + 1; });

export default async function RootLayout({ children }: LayoutProps<'/[lang]'>) {
  const lang = await getLang();
  const t = getDict(lang).footer;
  return (
    <html lang={LOCALE_TAG[lang]} className={`${archivo.variable} ${mono.variable} ${jp.variable}`}>
      <body>
        <LangProvider lang={lang}>
          <Suspense fallback={<header className="top"><div className="wrap"><div className="bar" style={{ minHeight: 98 }} /></div></header>}>
            <SiteHeader counts={counts} />
          </Suspense>
          <main>{children}</main>
          <SignInHost />
          <FavNudge />
          <NativeShell />
          <footer>
            <div className="wrap">
              <span>{t.data}</span>
              <span>{t.safety}</span>
              <span><Link href={href(lang, { kind: 'advertise' })}>{getDict(lang).advertise.footerLink}</Link></span>
              <a className="insta" href={`https://www.instagram.com/${INSTAGRAM}/`} target="_blank" rel="noopener">
                <InstagramIcon /> {t.follow} <b>@{INSTAGRAM}</b>
              </a>
              <span className="legal-links">
                <Link href={href(lang, { kind: 'privacy' })}>{accountDict(lang).footer.privacy}</Link>
                <Link href={href(lang, { kind: 'terms' })}>{accountDict(lang).footer.terms}</Link>
              </span>
            </div>
          </footer>
        </LangProvider>
      </body>
    </html>
  );
}
