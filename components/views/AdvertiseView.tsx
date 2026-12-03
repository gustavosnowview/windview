import { Suspense } from 'react';
import type { Metadata } from 'next';
import { WhatsAppIcon } from '@/components/Share';
import AdvertiseCta from '@/components/AdvertiseCta';
import { getDict } from '@/lib/i18n/dict';
import type { Locale } from '@/lib/i18n/locales';
import { alternates } from '@/lib/i18n/server';

export function advertiseMetadata(lang: Locale): Metadata {
  const t = getDict(lang).advertise;
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(lang, { kind: 'advertise' }) };
}

/** "Advertise on WindView": pitch for local businesses, with a WhatsApp button to talk to us. */
export default function AdvertiseView({ lang }: { lang: Locale }) {
  const t = getDict(lang);
  const a = t.advertise;
  return (
    <>
      <section className="wrap block advertise-page">
        <div>
          <div className="eyebrow">{a.eyebrow}</div>
          <h1>{a.title}</h1>
          <p className="lede">{a.lede}</p>
        </div>
        <ul className="adv-points">
          {a.points.map(([title, text]) => <li key={title}><b>{title}</b><span>{text}</span></li>)}
        </ul>
        <div className="adv-sample">
          <div className="eyebrow">{a.sampleLabel}</div>
          <article className="partner featured">
            <span className="p-logo" aria-hidden="true">KS</span>
            <div className="p-body">
              <span className="p-top"><span>{a.sampleKind}</span><span className="p-label">{t.partners.label}</span></span>
              <b className="p-name">{a.sampleName}</b>
              <span className="p-blurb">{a.sampleText}</span>
              <span className="p-offer">{a.sampleOffer}</span>
              <span className="p-actions"><span className="btn wa"><WhatsAppIcon />{t.partners.whatsapp}</span><span className="btn ghost">{t.partners.site}</span></span>
            </div>
          </article>
        </div>
        <div className="adv-cta">
          <p className="note" style={{ fontSize: 14 }}>{a.launch}</p>
          <Suspense fallback={null}><AdvertiseCta /></Suspense>
        </div>
      </section>
    </>
  );
}
