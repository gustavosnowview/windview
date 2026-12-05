'use client';
// Favourites live in this browser (localStorage). When the person is signed in, components/account/
// session.ts listens for changes (FAV_TOGGLE_EVENT) and mirrors them to the account.
import { useSyncExternalStore } from 'react';

const KEY = 'wv-favs';
const EVT = 'wv-favs';
export const FAV_TOGGLE_EVENT = 'wv-fav-toggle';
const EMPTY: string[] = [];
let cache: { raw: string | null; list: string[] } = { raw: null, list: EMPTY };

export function readFavorites(): string[] {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { /* storage blocked */ }
  if (raw === cache.raw) return cache.list;
  let list: string[] = EMPTY;
  try { list = raw ? (JSON.parse(raw) as string[]) : EMPTY; } catch { list = EMPTY; }
  cache = { raw, list };
  return list;
}
export function writeFavorites(list: string[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(EVT));
}
function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb); window.addEventListener('storage', cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener('storage', cb); };
}
export function useFavorites() {
  return useSyncExternalStore(subscribe, readFavorites, () => EMPTY);
}
export function toggleFavorite(id: string) {
  const cur = readFavorites();
  const on = !cur.includes(id);
  writeFavorites(on ? [...cur, id] : cur.filter((x) => x !== id));
  window.dispatchEvent(new CustomEvent(FAV_TOGGLE_EVENT, { detail: { id, on } }));
  return on;
}
