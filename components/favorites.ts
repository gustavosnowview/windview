'use client';
// Favourites live in this browser only (localStorage). Accounts that sync them come in phase 2.
import { useSyncExternalStore } from 'react';

const KEY = 'wv-favs';
const EVT = 'wv-favs';
const EMPTY: string[] = [];
let cache: { raw: string | null; list: string[] } = { raw: null, list: EMPTY };

function read(): string[] {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { /* storage blocked */ }
  if (raw === cache.raw) return cache.list;
  let list: string[] = EMPTY;
  try { list = raw ? (JSON.parse(raw) as string[]) : EMPTY; } catch { list = EMPTY; }
  cache = { raw, list };
  return list;
}
function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb); window.addEventListener('storage', cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener('storage', cb); };
}
export function useFavorites() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
export function toggleFavorite(id: string) {
  const cur = read();
  const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(EVT));
}
