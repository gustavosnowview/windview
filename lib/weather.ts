import 'server-only';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { connection } from 'next/server';
import { getSpot, SPOTS } from './spots';
import { derive, hoursFrom } from './conditions';
import type { Forecast, Hour, SpotView } from './types';

/*
 * The site never calls the weather APIs while someone waits for a page. A separate updater
 * (scripts/update-weather.mjs) fetches every spot's hourly forecast (wind, waves, tide) at a pace the
 * API allows and stores one snapshot:
 *   - in Supabase (table forecast_snapshot) when SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY are set;
 *     production uses this, updated by the GitHub Action every 3 h;
 *   - otherwise in data/forecast.json, for local development without Supabase.
 * Because the snapshot holds hourly values for the next days, each page shows the hour that is
 * "now" at the spot, so conditions move forward between updates.
 */
const FILE = path.join(process.cwd(), 'data/forecast.json');
// Production project (KiteView's own, separate from SnowView). The publishable key is read-only and
// meant to be public (row level security allows only reading the snapshot), so it can live in the
// code; env vars override both. Set KITEVIEW_LOCAL=1 to read data/forecast.json instead.
const DEFAULT_SB_URL = 'https://sgucsmncjevvtesnvolc.supabase.co';
const DEFAULT_SB_KEY = 'sb_publishable_ds_zOvK4AtvDBiSLKKXwHA_cT7uySt_';
const LOCAL = process.env.KITEVIEW_LOCAL === '1';
const SB_URL = LOCAL ? '' : (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SB_URL).replace(/\/$/, '');
const SB_KEY = LOCAL ? '' : process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || DEFAULT_SB_KEY;
const MEMO_MS = 60_000;

export type Snapshot = { fetchedAt: string; forecast: Record<string, Forecast> };

let fileMemo: { mtimeMs: number; snap: Snapshot } | null = null;
let sbMemo: { at: number; snap: Snapshot } | null = null;

async function fromFile(): Promise<Snapshot | null> {
  try {
    const { mtimeMs } = await stat(FILE);
    if (fileMemo?.mtimeMs === mtimeMs) return fileMemo.snap;
    const j = JSON.parse(await readFile(FILE, 'utf8'));
    const snap: Snapshot = { fetchedAt: j.fetchedAt, forecast: j.forecast || {} };
    fileMemo = { mtimeMs, snap };
    return snap;
  } catch {
    return null;
  }
}

async function fromSupabase(): Promise<Snapshot | null> {
  if (sbMemo && Date.now() - sbMemo.at < MEMO_MS) return sbMemo.snap;
  const headers: Record<string, string> = { apikey: SB_KEY };
  if (SB_KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${SB_KEY}`; // legacy anon JWT
  try {
    const res = await fetch(`${SB_URL}/rest/v1/forecast_snapshot?id=eq.1&select=fetched_at,forecast`, { headers, cache: 'no-store' });
    if (!res.ok) throw new Error(`Supabase ${res.status}`);
    const row = (await res.json())[0];
    if (!row) return sbMemo?.snap ?? null;
    const snap: Snapshot = { fetchedAt: row.fetched_at, forecast: row.forecast || {} };
    sbMemo = { at: Date.now(), snap };
    return snap;
  } catch (err) {
    console.error('[forecast] leitura do Supabase falhou', err);
    return sbMemo?.snap ?? null; // keep serving the last good snapshot
  }
}

async function snapshot(): Promise<Snapshot> {
  await connection();
  const snap = SB_URL && SB_KEY ? await fromSupabase() : await fromFile();
  if (!snap) throw new Error('Sem previsão: rode `npm run weather` para gerar o primeiro retrato');
  return snap;
}

/** Every spot with conditions for the hour that is "now" at the spot. */
export async function getViews(): Promise<{ fetchedAt: string; views: SpotView[] }> {
  const snap = await snapshot();
  const now = Date.now();
  const views = SPOTS.flatMap((s) => {
    const f = snap.forecast[s.id];
    const v = f && derive(s, f, now);
    return v ? [v] : [];
  });
  return { fetchedAt: snap.fetchedAt, views };
}

/** One spot with its hour-by-hour forecast, for the spot page. */
export async function getSpotForecast(id: string): Promise<{ fetchedAt: string; view: SpotView; hours: Hour[] } | null> {
  const spot = getSpot(id);
  if (!spot) return null;
  const snap = await snapshot();
  const f = snap.forecast[id];
  const now = Date.now();
  const view = f && derive(spot, f, now);
  if (!view) return null;
  return { fetchedAt: snap.fetchedAt, view, hours: hoursFrom(f, now, 48) };
}
