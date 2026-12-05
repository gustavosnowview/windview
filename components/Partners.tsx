// Local partners on a spot page, plus the "advertise here" card every spot shows.
import Link from 'next/link';
import { partnersFor, pick } from '@/lib/partners';
import { getDict } from '@/lib/i18n/dict';
import { href, type Locale } from '@/lib/i18n/locales';
import { waChat } from '@/lib/contact';
import { inPlacePt } from '@/lib/i18n/place-pt';
import { WhatsAppIcon } from './Share';

const initials = (name: string) =>
  name.replace(/\(.*?\)/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export default function LocalPartners({ spotName, spotId, lang }: { spotName: string; spotId: string; lang: Locale }) {
  const t = getDict(lang);
  const list = partnersFor(spotId);
  const em = inPlacePt({ id: spotId, name: spotName });
  const advertiseHref = `${href(lang, { kind: 'advertise' })}?spot=${encodeURIComponent(spotName)}&em=${encodeURIComponent(em)}`;
  const chat = waChat(t.advertise.waMessage(spotName, em));
  return (
    <section className="partners" aria-label={t.partners.title(spotName, em)}>
      {list.length > 0 && <div className="head"><h2>{t.partners.title(spotName, em)}</h2></div>}
      {list.length > 0 && <div className="partner-grid">
        {list.map((p) => (
          <article key={p.id} className={`partner ${p.featured ? 'featured' : ''} ${p.photo ? 'has-photo' : ''}`}>
            {p.photo
              // eslint-disable-next-line @next/next/no-img-element -- small partner photo, already sized
              ? <img className="p-photo" src={p.photo} alt={p.name} width={600} height={315} loading="lazy" />
              : p.logo
                // eslint-disable-next-line @next/next/no-img-element -- small square logo, already sized
                ? <img className="p-logo img" src={p.logo} alt="" width={64} height={64} loading="lazy" />
                : <span className="p-logo" aria-hidden="true">{initials(p.name)}</span>}
            <div className="p-body">
              <span className="p-top"><span>{t.partners.kinds[p.kind]}</span><span className="p-label">{t.partners.label}</span></span>
              <b className="p-name">{p.name}</b>
              <span className="p-blurb">{pick(p.blurb, lang)}</span>
              {p.offer && <span className="p-offer">{pick(p.offer, lang)}</span>}
              <span className="p-actions">
                {p.whatsapp && <a className="btn wa" href={`https://wa.me/${p.whatsapp}`} target="_blank" rel="noopener"><WhatsAppIcon />{t.partners.whatsapp}</a>}
                {p.url && <a className="btn ghost" href={p.url} target="_blank" rel="noopener">{/instagram\.com/.test(p.url) ? 'Instagram' : t.partners.site}</a>}
              </span>
            </div>
          </article>
        ))}
      </div>}
      <aside className="adv-banner">
        <div className="adv-icons" aria-hidden="true">
          <span>🪁</span><span>🏨</span><span>🍽️</span><span>🛍️</span>
        </div>
        <div className="adv-text">
          <div className="adv-eyebrow">{t.advertise.spotCardEyebrow}</div>
          <h2>{t.advertise.spotCardTitle(spotName, em)}</h2>
          <p>{t.advertise.spotCardText}</p>
        </div>
        <div className="adv-buttons">
          {chat && <a className="btn wa big" href={chat} target="_blank" rel="noopener"><WhatsAppIcon />{t.advertise.spotCardCta}</a>}
          <Link className="adv-more" href={advertiseHref}>{t.advertise.spotCardMore} →</Link>
        </div>
      </aside>
    </section>
  );
}
