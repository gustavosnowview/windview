// Privacy Policy and Terms of Use pages (text in lib/i18n/legal.ts).
import { legalDoc } from '@/lib/i18n/legal';
import type { Locale } from '@/lib/i18n/locales';

export default function LegalView({ lang, kind }: { lang: Locale; kind: 'privacy' | 'terms' }) {
  const d = legalDoc(lang, kind);
  return (
    <section className="wrap block legal-doc">
      <div>
        <h1>{d.title}</h1>
        <p className="note">{d.updated}</p>
        <p className="lede">{d.intro}</p>
      </div>
      {d.sections.map(([h, ps]) => (
        <div key={h}>
          <h2>{h}</h2>
          {ps.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
        </div>
      ))}
    </section>
  );
}
