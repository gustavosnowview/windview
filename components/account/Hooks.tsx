'use client';
// The places in the site that invite people to create an account, each at the moment it helps:
// the wind-alert bell and the gear-size card on spot pages, the locked 14-day forecast, a one-time
// note after the second favourite, a weekly banner on the home page and the header button.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { accountDict, gearSizes } from '@/lib/i18n/account';
import { href } from '@/lib/i18n/locales';
import { useLang } from '../I18n';
import { useFavorites } from '../favorites';
import { openSignIn } from './SignIn';
import { canPush } from './push';
import { setAlert, setPending, track, useAccount } from './session';

const Bell = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" />
  </svg>
);

/** Header: "Sign in" or the person's initial, linking to the account page. */
export function AccountButton() {
  const lang = useLang();
  const t = accountDict(lang);
  const { user } = useAccount();
  if (user === undefined) return <span className="acct-btn ghost" aria-hidden="true" />;
  if (!user) return <button className="acct-btn" type="button" onClick={() => openSignIn({ cta: 'header' })}>{t.signIn}</button>;
  return (
    <Link className="acct-btn me" href={href(lang, { kind: 'account' })} aria-label={t.myAccount} title={user.email ?? t.myAccount}>
      {(user.email || '?').slice(0, 1).toUpperCase()}
    </Link>
  );
}

/** Spot page: ask for a wind alert (stored now; email delivery is the next phase). */
export function AlertBell({ spot }: { spot: { id: string; name: string } }) {
  const lang = useLang();
  const t = accountDict(lang).bell;
  const { user, alerts } = useAccount();
  const mine = alerts.find((a) => a.spot_id === spot.id);
  const [open, setOpen] = useState(false);
  const [min, setMin] = useState(18);
  useEffect(() => { if (user === null) track('alert', 'view', lang); }, [user, lang]);
  if (mine && !open) {
    return <button className="btn ghost bell on" type="button" onClick={() => { setMin(mine.min_kn); setOpen(true); }}><Bell /> {t.on(mine.min_kn)}</button>;
  }
  if (open && user) {
    return (
      <form className="bell-form" onSubmit={async (e) => { e.preventDefault(); await setAlert(spot.id, min); setOpen(false); }}>
        <label><span>{t.min}</span>
          <select value={min} onChange={(e) => setMin(Number(e.target.value))}>
            {[12, 14, 16, 18, 20, 22, 25, 28].map((k) => <option key={k} value={k}>{k}+ kn</option>)}
          </select>
        </label>
        <button className="btn primary">{t.save}</button>
        <span className="note">{canPush() ? t.push : t.soon}</span>
      </form>
    );
  }
  return (
    <button className="btn ghost bell" type="button" onClick={() => {
      if (user) { setOpen(true); return; }
      setPending({ type: 'alert', spot: spot.id, min: 18 });
      openSignIn({ cta: 'alert', spot });
    }}><Bell /> {t.ask}</button>
  );
}

/** Spot page: gear size now. Generic range for visitors; personal sizes with a weight in the profile. */
export function GearAdvice({ wind }: { wind: number }) {
  const lang = useLang();
  const t = accountDict(lang).kite;
  const { user, profile } = useAccount();
  useEffect(() => { if (user === null) track('kite', 'view', lang); }, [user, lang]);
  const kg = profile?.weight_kg;
  if (user && kg) {
    const s = gearSizes(wind, kg);
    const sports = profile?.sports?.length ? profile.sports : ['kite'];
    return (
      <div className="gear mine">
        <div className="k">{t.mine(kg)}</div>
        <div className="gear-row">
          {sports.includes('kite') && <span><small>{t.kite}</small><b className="num">{s.kite ? `${s.kite} m²` : '—'}</b></span>}
          {sports.includes('wing') && <span><small>{t.wing}</small><b className="num">{s.wing ? `${s.wing} m²` : '—'}</b></span>}
          {sports.includes('wind') && <span><small>{t.sail}</small><b className="num">{s.sail ? `${s.sail} m²` : '—'}</b></span>}
        </div>
        <p className="note">{t.note}</p>
      </div>
    );
  }
  // The panel already shows the kite for 75 kg just above; here we only invite to personalise it.
  return (
    <div className="gear">
      <div className="k">{t.title}</div>
      {user
        ? <Link className="link" href={href(lang, { kind: 'account' })}>{t.setWeight} →</Link>
        : <button className="link" type="button" onClick={() => openSignIn({ cta: 'kite' })}>{t.cta} →</button>}
    </div>
  );
}

/** Spot page: days beyond the free forecast, blurred, with the Premium teaser. */
export function LockedDays() {
  const lang = useLang();
  const t = accountDict(lang).days;
  const { user } = useAccount();
  useEffect(() => { track('days', 'view', lang); }, [lang]);
  return (
    <div className="locked">
      <div className="locked-fake" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ height: `${30 + ((i * 37) % 60)}%` }} />)}</div>
      <div className="locked-text">
        <span className="badge">{t.badge}</span>
        <b>{t.title}</b>
        <span>{t.text}</span>
        {!user && <button className="btn" type="button" onClick={() => openSignIn({ cta: 'days' })}>{t.cta}</button>}
      </div>
    </div>
  );
}

/** One-time note after the second favourite while signed out. */
export function FavNudge() {
  const lang = useLang();
  const t = accountDict(lang).favNudge;
  const { user } = useAccount();
  const favs = useFavorites();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (user !== null || favs.length < 2) return;
    let done = false;
    try { done = localStorage.getItem('wv-fav-nudge') === '1'; } catch { /* ignore */ }
    if (done) return;
    try { localStorage.setItem('wv-fav-nudge', '1'); } catch { /* ignore */ }
    const on = setTimeout(() => { setShow(true); track('fav', 'view', lang); }, 0);
    const off = setTimeout(() => setShow(false), 9000);
    return () => { clearTimeout(on); clearTimeout(off); };
  }, [favs.length, user, lang]);
  if (!show) return null;
  return (
    <div className="toast" role="status">
      <span>{t.text}</span>
      <button className="link" type="button" onClick={() => { setShow(false); openSignIn({ cta: 'fav' }); }}>{t.cta} →</button>
      <button className="x" type="button" aria-label="×" onClick={() => setShow(false)}>×</button>
    </div>
  );
}

/** Home page: from the third visit, at most once a week, easy to dismiss. */
export function HomeBanner() {
  const lang = useLang();
  const t = accountDict(lang).banner;
  const { user } = useAccount();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (user !== null) return;
    let due = false;
    try {
      const visits = Number(localStorage.getItem('wv-visits') || '0') + 1;
      localStorage.setItem('wv-visits', String(visits));
      const last = Number(localStorage.getItem('wv-banner') || '0');
      due = visits >= 3 && Date.now() - last > 7 * 864e5;
    } catch { /* storage blocked: never show */ }
    if (!due) return;
    const id = setTimeout(() => { setShow(true); track('banner', 'view', lang); }, 0);
    return () => clearTimeout(id);
  }, [user, lang]);
  if (!show) return null;
  const hide = () => { setShow(false); try { localStorage.setItem('wv-banner', String(Date.now())); } catch { /* ignore */ } };
  return (
    <div className="wrap"><div className="join-banner">
      <div><b>{t.title}</b><span>{t.text}</span></div>
      <div className="acts">
        <button className="btn primary" type="button" onClick={() => { hide(); openSignIn({ cta: 'banner' }); }}>{t.cta}</button>
        <button className="link" type="button" onClick={hide}>{t.dismiss}</button>
      </div>
    </div></div>
  );
}
