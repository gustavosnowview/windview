import data from '@/data/spots.json';
import type { ContinentId, Spot } from './types';

export const SPOTS = data as Spot[];

/** Continents in display order. Names and URL words are per language (lib/i18n). */
export const CONTINENTS: { id: ContinentId }[] = [
  { id: 'sul' }, { id: 'norte' }, { id: 'europa' }, { id: 'africa' }, { id: 'asia' }, { id: 'oceania' },
];
export const continentById = (id: string) => CONTINENTS.find((c) => c.id === id);

const BY_ID = new Map(SPOTS.map((r) => [r.id, r]));
export const getSpot = (id: string) => BY_ID.get(id);

// Explicit setting first; on Vercel fall back to the project's production domain.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
