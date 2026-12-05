// Local partners shown on spot pages: schools, places to stay, restaurants, rentals.
// data/partners.json holds REAL partners only (example data lives on branch esboco/publicidade).
import partners from '@/data/partners.json';
import type { Locale } from './i18n/locales';

type Text = Partial<Record<Locale, string>>;
export type PartnerKind = 'school' | 'stay' | 'food' | 'rental' | 'shop';
export type Partner = {
  id: string;
  /** spots where the card appears */
  spots: string[];
  kind: PartnerKind;
  name: string;
  /** shown first and highlighted */
  featured?: boolean;
  blurb: Text;
  offer?: Text;
  /** website, booking page or Instagram */
  url?: string;
  /** digits only, international format, for a wa.me button */
  whatsapp?: string;
  /** image in public/partners, e.g. "/partners/hotel-x.webp" */
  photo?: string;
  /** square logo in public/partners, shown in place of the initials when there is no photo */
  logo?: string;
};

const PARTNERS = partners as Partner[];
const KIND_ORDER: PartnerKind[] = ['school', 'rental', 'shop', 'stay', 'food'];

/** Text in the visitor's language, falling back to English, then Portuguese. */
export const pick = (t: Text | undefined, lang: Locale) => (t ? t[lang] ?? t.en ?? t.pt ?? '' : '');

export const partnersFor = (spotId: string) =>
  PARTNERS.filter((p) => p.spots.includes(spotId)).sort(
    (a, b) => Number(!!b.featured) - Number(!!a.featured) || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind),
  );
