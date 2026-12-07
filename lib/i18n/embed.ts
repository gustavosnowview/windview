// Text for the embeddable widget (app/embed), per language. Kept apart from dict.ts; the widget also
// reuses the site dictionary for wind, gusts, waves and tide.
import type { Locale } from './locales';

export type EmbedDict = {
  /** "14:00 hora local" — the hour the numbers are for, at the spot */
  at: (hhmm: string) => string;
  full: string;
  notFound: string;
  notFoundLede: string;
};

const EMBED: Record<Locale, EmbedDict> = {
  pt: { at: (t) => `${t} hora local`, full: 'Ver previsão completa', notFound: 'Spot não encontrado', notFoundLede: 'Confira o endereço do widget.' },
  en: { at: (t) => `${t} local time`, full: 'See full forecast', notFound: 'Spot not found', notFoundLede: 'Check the widget address.' },
  es: { at: (t) => `${t} hora local`, full: 'Ver previsión completa', notFound: 'Spot no encontrado', notFoundLede: 'Revisa la dirección del widget.' },
  fr: { at: (t) => `${t} heure locale`, full: 'Voir la prévision complète', notFound: 'Spot introuvable', notFoundLede: 'Vérifiez l’adresse du widget.' },
  de: { at: (t) => `${t} Ortszeit`, full: 'Ganze Vorhersage ansehen', notFound: 'Spot nicht gefunden', notFoundLede: 'Bitte die Widget-Adresse prüfen.' },
  it: { at: (t) => `${t} ora locale`, full: 'Vedi la previsione completa', notFound: 'Spot non trovato', notFoundLede: 'Controlla l’indirizzo del widget.' },
  ja: { at: (t) => `現地時間 ${t}`, full: '詳しい予報を見る', notFound: 'スポットが見つかりません', notFoundLede: 'ウィジェットのアドレスを確認してください。' },
};

export const embedDict = (lang: Locale): EmbedDict => EMBED[lang];
