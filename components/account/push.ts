'use client';
// Wind-alert notifications on the App Store / Google Play apps (mobile/). The app loads this site,
// so the phone's push token is read here through the native PushNotifications plugin and saved in
// the push_tokens table (supabase/push.sql); scripts/send-alerts.mjs sends the notifications.
// In a normal browser window.Capacitor doesn't exist and every function here does nothing.
import type { SupabaseClient } from '@supabase/supabase-js';

/** Android needs the Firebase project's google-services.json in the app before it may register. */
const ANDROID_READY = false;
const TOKEN_KEY = 'wv-push-token';

type Listener = { remove: () => Promise<void> };
type Push = {
  checkPermissions: () => Promise<{ receive: string }>;
  requestPermissions: () => Promise<{ receive: string }>;
  register: () => Promise<void>;
  addListener: (event: string, cb: (x: never) => void) => Promise<Listener>;
};
type Cap = { isNativePlatform?: () => boolean; getPlatform?: () => string; Plugins?: { PushNotifications?: Push } };

function native(): { push: Push; platform: 'ios' | 'android' } | null {
  if (typeof window === 'undefined') return null;
  const cap = (window as unknown as { Capacitor?: Cap }).Capacitor;
  const push = cap?.Plugins?.PushNotifications;
  const platform = cap?.getPlatform?.();
  if (!cap?.isNativePlatform?.() || !push || (platform !== 'ios' && platform !== 'android')) return null;
  if (platform === 'android' && !ANDROID_READY) return null;
  return { push, platform };
}

/** True inside the app, where alerts arrive as notifications on the phone. */
export const canPush = () => native() !== null;

/**
 * Registers this phone for the signed-in rider's alerts. With ask=false it only refreshes the token
 * when notifications are already allowed (no permission prompt out of the blue).
 * Returns whether notifications are on.
 */
export async function registerPush(c: SupabaseClient, userId: string, lang: string, ask: boolean): Promise<boolean> {
  const n = native();
  if (!n) return false;
  try {
    let { receive } = await n.push.checkPermissions();
    if (receive !== 'granted' && ask && receive !== 'denied') ({ receive } = await n.push.requestPermissions());
    if (receive !== 'granted') return false;
    const token = await new Promise<string | null>((resolve) => {
      const ls: Promise<Listener>[] = [];
      const done = (t: string | null) => { ls.forEach((l) => void l.then((x) => x.remove())); resolve(t); };
      ls.push(n.push.addListener('registration', ((x: { value: string }) => done(x.value)) as (x: never) => void));
      ls.push(n.push.addListener('registrationError', (() => done(null)) as (x: never) => void));
      setTimeout(() => done(null), 15000);
      void n.push.register();
    });
    if (!token) return false;
    await c.from('push_tokens').upsert({ token, user_id: userId, platform: n.platform, lang, updated_at: new Date().toISOString() });
    try { localStorage.setItem(TOKEN_KEY, token); } catch { /* ignore */ }
    return true;
  } catch {
    return false;
  }
}

/** On sign-out: this phone stops receiving that rider's alerts. */
export async function forgetPush(c: SupabaseClient) {
  let token: string | null = null;
  try { token = localStorage.getItem(TOKEN_KEY); localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  if (token) await c.from('push_tokens').delete().eq('token', token);
}

/** Tapping a notification opens the spot it is about (the sender puts the page in data.url). */
export function listenForTaps() {
  const n = native();
  if (!n) return;
  void n.push.addListener('pushNotificationActionPerformed', ((a: { notification?: { data?: { url?: string } } }) => {
    const url = a.notification?.data?.url;
    if (url && url.startsWith('/')) location.href = url;
  }) as (x: never) => void);
}
