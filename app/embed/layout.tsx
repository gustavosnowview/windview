import type { Metadata } from 'next';
import { Archivo, JetBrains_Mono } from 'next/font/google';
import { SITE_URL } from '@/lib/spots';
import './embed.css';

// Root layout of the widget that partner sites put in an <iframe> (/embed/<spot>). It is a separate
// root from app/[lang]: no header, footer, sign-in, nudges or app shell, and its own small stylesheet.
// The language comes from ?lang= (read in the page), so <html lang> here is the default.
const archivo = Archivo({ variable: '--font-archivo', subsets: ['latin', 'latin-ext'], axes: ['wdth'] });
const mono = JetBrains_Mono({ variable: '--font-mono', subsets: ['latin'], weight: ['400', '600'] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // The real spot pages are the ones that should rank; the widget must not compete with them.
  robots: { index: false, follow: true },
};

export default function EmbedLayout({ children }: LayoutProps<'/embed'>) {
  return (
    <html lang="pt" className={`${archivo.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
