'use client';
// The sign-in sheet: email → 6-digit code (works even if the email is opened on another device),
// plus "Continue with Google" once that provider is turned on. Any invitation opens it with
// openSignIn({ reason }), and the sheet says why an account helps in that moment.
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { accountDict } from '@/lib/i18n/account';
import { inPlacePt } from '@/lib/i18n/place-pt';
import { href } from '@/lib/i18n/locales';
import { useLang } from '../I18n';
import { GOOGLE_ENABLED, sendCode, signInWithGoogle, track, useAccount, verifyCode, type Cta } from './session';

type Reason = { cta: Cta; spot?: { id: string; name: string } };
const OPEN = 'wv-open-signin';
export function openSignIn(r: Reason) { window.dispatchEvent(new CustomEvent<Reason>(OPEN, { detail: r })); }

export function SignInForm({ reason, onDone }: { reason: Reason; onDone?: () => void }) {
  const lang = useLang();
  const t = accountDict(lang).sheet;
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const codeRef = useRef<HTMLInputElement>(null);
  const back = () => `${location.origin}${location.pathname}`;
  const fail = (e: { status?: number; message?: string } | null) => {
    if (!e) return;
    setErr(e.status === 429 || /rate|many/i.test(e.message || '') ? t.errMany : step === 'code' ? t.errCode : t.errGeneric);
  };
  const send = async () => {
    setBusy(true); setErr('');
    const e = await sendCode(email.trim(), back());
    setBusy(false);
    if (e) return fail(e);
    setStep('code');
    setTimeout(() => codeRef.current?.focus(), 50);
  };
  const verify = async () => {
    setBusy(true); setErr('');
    const e = await verifyCode(email.trim(), code.trim());
    setBusy(false);
    if (e) return setErr(e.status === 429 ? t.errMany : t.errCode);
    track(reason.cta, 'signup', lang);
    onDone?.();
  };
  return (
    <div className="signin-form">
      {GOOGLE_ENABLED && step === 'email' && (
        <>
          <button className="btn google" type="button" onClick={() => void signInWithGoogle(back())}>
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            {t.google}
          </button>
          <div className="or"><span>{t.or}</span></div>
        </>
      )}
      {step === 'email' ? (
        <form onSubmit={(e) => { e.preventDefault(); if (!busy) void send(); }}>
          <label className="field">
            <span>{t.email}</span>
            <input type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" />
          </label>
          <button className="btn primary" disabled={busy || !email.includes('@')}>{busy ? '…' : t.sendCode}</button>
        </form>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (!busy) void verify(); }}>
          <p className="note">{t.codeSent(email.trim())}</p>
          <label className="field">
            <span>{t.code}</span>
            <input ref={codeRef} className="code num" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={8}
              value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" />
          </label>
          <button className="btn primary" disabled={busy || code.length < 6}>{busy ? '…' : t.verify}</button>
          <div className="row-links">
            <button type="button" className="link" onClick={() => void send()} disabled={busy}>{t.resend}</button>
            <button type="button" className="link" onClick={() => { setStep('email'); setCode(''); setErr(''); }}>{t.otherEmail}</button>
          </div>
        </form>
      )}
      {err && <p className="err" role="alert">{err}</p>}
      <p className="legal">
        {t.legal[0]}<Link href={href(lang, { kind: 'terms' })}>{t.legal[1]}</Link>{t.legal[2]}<Link href={href(lang, { kind: 'privacy' })}>{t.legal[3]}</Link>.
      </p>
    </div>
  );
}

/** Mounted once in the layout; shows the sheet when any invitation asks for it. */
export function SignInHost() {
  const lang = useLang();
  const t = accountDict(lang).sheet;
  const { user } = useAccount();
  const [reason, setReason] = useState<Reason | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const on = (e: Event) => { const r = (e as CustomEvent<Reason>).detail; setReason(r); track(r.cta, 'click', lang); };
    window.addEventListener(OPEN, on);
    return () => window.removeEventListener(OPEN, on);
  }, [lang]);
  useEffect(() => { const d = dialog.current; if (reason && d && !d.open) d.showModal(); }, [reason]);
  // Close by itself once signed in.
  useEffect(() => { if (user && reason) dialog.current?.close(); }, [user, reason]);
  const lede = !reason ? '' : reason.cta === 'alert' && reason.spot ? t.ledeAlert(reason.spot.name, inPlacePt(reason.spot))
    : reason.cta === 'kite' ? t.ledeKite : reason.cta === 'fav' ? t.ledeFav : reason.cta === 'days' ? t.ledeDays : t.ledeGeneric;
  return (
    <dialog ref={dialog} className="sheet" onClose={() => setReason(null)} aria-labelledby="signin-title">
      {reason && (
        <>
          <button className="x" type="button" aria-label={t.close} onClick={() => dialog.current?.close()}>×</button>
          <h2 id="signin-title">{t.title}</h2>
          <p className="lede">{lede}</p>
          <ul className="perks">{t.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
          <SignInForm reason={reason} onDone={() => dialog.current?.close()} />
        </>
      )}
    </dialog>
  );
}
