import { LOCALES } from '@/lib/i18n/locales';
import { NotFoundBox, readOptions } from '../../../parts';

// "Spot not found" box for /embed/<unknown id>. proxy.ts rewrites those requests here (?lang and
// ?theme become path words). This layout draws the box in that language and theme; the page only
// calls notFound(), which is what gives the response its 404 status (as app/[lang]/nao-encontrado).
export function generateStaticParams() {
  return LOCALES.flatMap((lang) => ['auto', 'light', 'dark'].map((theme) => ({ lang, theme })));
}

export default async function EmbedNotFoundLayout({ params, children }: LayoutProps<'/embed/nao-encontrado/[lang]/[theme]'>) {
  const p = await params;
  const { lang, theme } = readOptions(p.lang, p.theme);
  return <>{children}<NotFoundBox lang={lang} theme={theme} /></>;
}
