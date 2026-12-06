'use client';
// Accounts run entirely in the browser (Supabase Auth + row-level security), so every page stays
// static and fast. The Supabase library is only downloaded for people who are signed in, who come
// back from a sign-in link, or who open the sign-in sheet.
import { useSyncExternalStore } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { readFavorites, writeFavorites, FAV_TOGGLE_EVENT } from '../favorites';
import { forgetPush, registerPush } from './push';

const SB_URL = 'https://sgucsmncjevvtesnvolc.supabase.co';
const SB_KEY = 'sb_publishable_ds_zOvK4AtvDBiSLKKXwHA_cT7uySt_';
const TOKEN_KEY = 'sb-sgucsmncjevvtesnvolc-auth-token';
/** Set to true once the Google provider is configured in Supabase (Auth → Sign In / Providers). */
export const GOOGLE_ENABLED = false;

export type User = { id: string; email: string | null };
export type Sport = 'kite' | 'wind' | 'wing';
export type Profile = { weight_kg: number | null; sports: Sport[]; level: 'beginner' | 'intermediate' | 'advanced' | null; home_spot: string | null };
export type Alert = { spot_id: string; min_kn: number };
type State = { user: User | null | undefined; profile: Profile | null; alerts: Alert[] };

// undefined user = still finding out (render nothing account-specific yet)
let state: State = { user: undefined, profile: null, alerts: [] };
const subs = new Set<() => void>();
const emit = (patch: Partial<State>) => { state = { ...state, ...patch }; subs.forEach((f) => f()); };

let clientP: Promise<SupabaseClient> | null = null;
export function supabase(): Promise<SupabaseClient> {
  clientP ??= import('@supabase/supabase-js').then(({ createClient }) => {
    const c = createClient(SB_URL, SB_KEY, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    c.auth.onAuthStateChange((_event, session) => { void setUser(session?.user ? { id: session.user.id, email: session.user.email ?? null } : null); });
    return c;
  });
  return clientP;
}

let started = false;
function start() {
  if (started || typeof window === 'undefined') return;
  started = true;
  let hasToken = false;
  try { hasToken = Boolean(localStorage.getItem(TOKEN_KEY)); } catch { /* storage blocked */ }
  const back = /[?&](code|error_description)=/.test(location.search); // returning from an email or Google link
  if (hasToken || back) void supabase().then((c) => c.auth.getSession());
  else emit({ user: null });
  window.addEventListener(FAV_TOGGLE_EVENT, (e) => void pushFavorite((e as CustomEvent<{ id: string; on: boolean }>).detail));
}

async function setUser(user: User | null) {
  if (state.user !== undefined && (state.user?.id ?? null) === (user?.id ?? null)) return;
  emit({ user, profile: null, alerts: [] });
  if (!user) return;
  // Clean the ?code=… left by a sign-in link.
  if (/[?&]code=/.test(location.search)) history.replaceState(null, '', location.pathname);
  const c = await supabase();
  const [{ data: profile }, { data: alerts }] = await Promise.all([
    c.from('profiles').select('weight_kg, sports, level, home_spot').eq('id', user.id).maybeSingle(),
    c.from('alerts').select('spot_id, min_kn').order('created_at'),
  ]);
  emit({ profile: (profile as Profile | null) ?? null, alerts: (alerts as Alert[] | null) ?? [] });
  await syncFavorites(user, c);
  await runPending();
  // In the app, keep this phone's notification token fresh (no prompt unless they already allowed it).
  if (state.alerts.length) void registerPush(c, user.id, lang(), false);
}

/** Merges this browser's favourites with the account's, so both end up with the union. */
async function syncFavorites(user: User, c: SupabaseClient) {
  const { data } = await c.from('favorites').select('spot_id');
  const server = (data ?? []).map((r: { spot_id: string }) => r.spot_id);
  const local = readFavorites();
  writeFavorites([...new Set([...local, ...server])]);
  const missing = local.filter((id) => !server.includes(id));
  if (missing.length) await c.from('favorites').upsert(missing.map((spot_id) => ({ user_id: user.id, spot_id })));
}
async function pushFavorite({ id, on }: { id: string; on: boolean }) {
  const u = state.user;
  if (!u) return;
  const c = await supabase();
  if (on) await c.from('favorites').upsert({ user_id: u.id, spot_id: id });
  else await c.from('favorites').delete().eq('spot_id', id);
}

// ---- What the person wanted to do before signing in (done right after sign-in)
type Pending = { type: 'alert'; spot: string; min: number };
const PENDING_KEY = 'wv-pending';
export function setPending(p: Pending) { try { sessionStorage.setItem(PENDING_KEY, JSON.stringify(p)); } catch { /* ignore */ } }
async function runPending() {
  let p: Pending | null = null;
  try { p = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null'); sessionStorage.removeItem(PENDING_KEY); } catch { /* ignore */ }
  if (p?.type === 'alert') await setAlert(p.spot, p.min);
}

// ---- Hooks
export function useAccount(): State {
  return useSyncExternalStore((cb) => { start(); subs.add(cb); return () => { subs.delete(cb); }; }, () => state, () => SERVER_STATE);
}
const SERVER_STATE: State = { user: undefined, profile: null, alerts: [] };

// ---- Actions
export async function sendCode(email: string, redirectTo: string) {
  const c = await supabase();
  const { error } = await c.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo, shouldCreateUser: true } });
  return error;
}
export async function verifyCode(email: string, token: string) {
  const c = await supabase();
  const { error } = await c.auth.verifyOtp({ email, token, type: 'email' });
  return error;
}
export async function signInWithGoogle(redirectTo: string) {
  const c = await supabase();
  return (await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })).error;
}
export async function signOut() {
  const c = await supabase();
  await forgetPush(c);
  await c.auth.signOut();
}
export async function saveProfile(p: Profile, lang: string) {
  const u = state.user;
  if (!u) return 'not signed in';
  const c = await supabase();
  const { error } = await c.from('profiles').upsert({ id: u.id, ...p, lang, updated_at: new Date().toISOString() });
  if (!error) emit({ profile: p });
  return error?.message ?? null;
}
export async function setAlert(spot: string, min: number) {
  const u = state.user;
  if (!u) return;
  const c = await supabase();
  const { error } = await c.from('alerts').upsert({ user_id: u.id, spot_id: spot, min_kn: min });
  if (!error) emit({ alerts: [...state.alerts.filter((a) => a.spot_id !== spot), { spot_id: spot, min_kn: min }] });
  // In the app, the first alert asks to allow notifications on this phone.
  if (!error) void registerPush(c, u.id, lang(), true);
}
const lang = () => document.documentElement.lang.slice(0, 2) || 'en';
export async function removeAlert(spot: string) {
  const c = await supabase();
  const { error } = await c.from('alerts').delete().eq('spot_id', spot);
  if (!error) emit({ alerts: state.alerts.filter((a) => a.spot_id !== spot) });
}
export async function deleteAccount() {
  const c = await supabase();
  const { error } = await c.rpc('delete_my_account');
  if (error) return error.message;
  await c.auth.signOut();
  writeFavorites([]);
  return null;
}

// ---- Anonymous counts of the sign-up invitations (no user id, nothing personal)
export type Cta = 'alert' | 'kite' | 'fav' | 'days' | 'banner' | 'header';
const seen = new Set<string>();
export function track(cta: Cta, action: 'view' | 'click' | 'signup', lang: string) {
  if (action === 'view') { if (seen.has(cta)) return; seen.add(cta); }
  try {
    void fetch(`${SB_URL}/rest/v1/cta_events`, {
      method: 'POST', keepalive: true,
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ cta, action, lang }),
    }).catch(() => {});
  } catch { /* ignore */ }
}
