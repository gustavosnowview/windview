'use client';
import Link from 'next/link';
import { href } from '@/lib/i18n/locales';
import { useDict, useLang } from './I18n';

export default function NotFoundView() {
  const lang = useLang();
  const t = useDict().notFound;
  return (
    <section className="wrap block" style={{ paddingBottom: 64 }}>
      <div>
        <div className="eyebrow">{t.eyebrow}</div>
        <h1>{t.title}</h1>
        <p className="lede">{t.lede}</p>
      </div>
      <div><Link className="btn" href={href(lang, { kind: 'home' })}>{t.cta}</Link></div>
    </section>
  );
}
