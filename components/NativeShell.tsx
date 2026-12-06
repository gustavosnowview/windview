'use client';
// Inside the App Store / Google Play apps (mobile/, Capacitor loads this site): links to other sites
// (Instagram, WhatsApp, partners) open in an in-app browser sheet instead of replacing WindView,
// the status bar follows the light/dark theme, and Android's back button goes back a page.
// In a normal browser window.Capacitor doesn't exist and this does nothing.
import { useEffect } from 'react';
import { listenForTaps } from './account/push';

type Plugin = Record<string, (arg?: unknown) => Promise<unknown>> & { addListener?: (e: string, cb: (x: { canGoBack: boolean }) => void) => void };
type Cap = { isNativePlatform?: () => boolean; getPlatform?: () => string; Plugins?: Record<string, Plugin | undefined> };

export default function NativeShell() {
  useEffect(() => {
    const cap = (window as unknown as { Capacitor?: Cap }).Capacitor;
    if (!cap?.isNativePlatform?.()) return;
    const { Browser, StatusBar, App } = cap.Plugins ?? {};
    document.documentElement.classList.add('in-app', `in-app-${cap.getPlatform?.() ?? 'native'}`);

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || !/^https?:/.test(a.href) || new URL(a.href).host === location.host) return;
      e.preventDefault();
      if (Browser?.open) void Browser.open({ url: a.href });
      else location.href = a.href;
    };
    document.addEventListener('click', onClick);

    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    const paint = () => void StatusBar?.setStyle?.({ style: dark.matches ? 'DARK' : 'LIGHT' }).catch(() => {});
    paint();
    dark.addEventListener('change', paint);

    listenForTaps();

    App?.addListener?.('backButton', ({ canGoBack }) => {
      if (canGoBack) history.back();
      else void App.exitApp?.();
    });

    return () => {
      document.removeEventListener('click', onClick);
      dark.removeEventListener('change', paint);
    };
  }, []);
  return null;
}
