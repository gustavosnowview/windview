'use client';
// /pt/conta, /en/account…: sign-in form when signed out; profile, alerts and favourites when in.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { accountDict } from '@/lib/i18n/account';
import { href } from '@/lib/i18n/locales';
import { SPOTS } from '@/lib/spots';
import { useLang } from '../I18n';
import { useFavorites } from '../favorites';
import { SignInForm } from './SignIn';
import { deleteAccount, removeAlert, saveProfile, signOut, useAccount, type Profile, type Sport } from './session';

const BY_ID = new Map(SPOTS.map((s) => [s.id, s]));
const SORTED = [...SPOTS].sort((a, b) => a.name.localeCompare(b.name));

export default function AccountView() {
  const lang = useLang();
  const t = accountDict(lang).page;
  const { user, profile, alerts } = useAccount();
  const favs = useFavorites();
  const [deleted, setDeleted] = useState(false);

  if (user === undefined) return <section className="wrap block"><div className="loading">…</div></section>;
  if (deleted) return <section className="wrap block"><h1>{t.title}</h1><p className="lede">{t.deleted}</p></section>;
  if (!user) {
    return (
      <section className="wrap block account">
        <h1>{t.signInTitle}</h1>
        <div className="panel narrow"><SignInForm reason={{ cta: 'header' }} /></div>
      </section>
    );
  }
  return (
    <section className="wrap block account">
      <div>
        <h1>{t.title}</h1>
        <p className="lede">{t.signedAs(user.email ?? '')}</p>
      </div>
      <div className="acc-grid">
        <ProfileForm key={profile ? 'p' : 'np'} initial={profile} />
        <div className="panel">
          <h3>{t.alerts}</h3>
          {alerts.length ? (
            <ul className="acc-list">
              {alerts.map((a) => {
                const s = BY_ID.get(a.spot_id);
                return (
                  <li key={a.spot_id}>
                    <Link href={href(lang, { kind: 'spot', id: a.spot_id })}>{s?.name ?? a.spot_id}</Link>
                    <span className="num">{t.alertMin(a.min_kn)}</span>
                    <button className="link" type="button" onClick={() => void removeAlert(a.spot_id)}>{t.remove}</button>
                  </li>
                );
              })}
            </ul>
          ) : <p className="note">{t.noAlerts}</p>}
          <p className="note" style={{ marginTop: 10 }}>{t.alertsNote}</p>
          <h3 style={{ marginTop: 22 }}>★ {t.favorites(favs.length)}</h3>
          <Link className="btn" href={href(lang, { kind: 'favorites' })}>{t.seeFavorites}</Link>
        </div>
      </div>
      <div className="acc-actions">
        <button className="btn" type="button" onClick={() => void signOut()}>{t.signOut}</button>
        <button className="link danger" type="button" onClick={async () => {
          if (!window.confirm(t.deleteConfirm)) return;
          const err = await deleteAccount();
          if (!err) setDeleted(true); else window.alert(err);
        }}>{t.delete}</button>
      </div>
    </section>
  );
}

function ProfileForm({ initial }: { initial: Profile | null }) {
  const lang = useLang();
  const t = accountDict(lang).page;
  const [weight, setWeight] = useState(initial?.weight_kg ? String(initial.weight_kg) : '');
  const [sports, setSports] = useState<Sport[]>(initial?.sports?.length ? initial.sports : ['kite']);
  const [level, setLevel] = useState<Profile['level']>(initial?.level ?? null);
  const [home, setHome] = useState(initial?.home_spot ?? '');
  const [status, setStatus] = useState<'' | 'saving' | 'saved' | string>('');
  useEffect(() => { if (status === 'saved') { const id = setTimeout(() => setStatus(''), 2500); return () => clearTimeout(id); } }, [status]);
  const toggle = (s: Sport) => setSports((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));
  return (
    <form className="panel profile" onSubmit={async (e) => {
      e.preventDefault();
      setStatus('saving');
      const kg = Number(weight);
      const err = await saveProfile({ weight_kg: kg >= 30 && kg <= 150 ? Math.round(kg) : null, sports, level, home_spot: home || null }, lang);
      setStatus(err ? err : 'saved');
    }}>
      <h3>{t.profile}</h3>
      <label className="field"><span>{t.weight}</span>
        <input className="num" type="number" inputMode="numeric" min={30} max={150} value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="75" />
      </label>
      <fieldset className="field"><legend>{t.sports}</legend>
        <div className="chips">
          {(['kite', 'wing', 'wind'] as Sport[]).map((s) => (
            <label key={s} className={`chip ${sports.includes(s) ? 'on' : ''}`}>
              <input type="checkbox" checked={sports.includes(s)} onChange={() => toggle(s)} /> {t.sportNames[s]}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="field"><span>{t.level}</span>
        <select value={level ?? ''} onChange={(e) => setLevel((e.target.value || null) as Profile['level'])}>
          <option value="">—</option>
          {(['beginner', 'intermediate', 'advanced'] as const).map((l) => <option key={l} value={l}>{t.levels[l]}</option>)}
        </select>
      </label>
      <label className="field"><span>{t.homeSpot}</span>
        <select value={home} onChange={(e) => setHome(e.target.value)}>
          <option value="">{t.none}</option>
          {SORTED.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
      <p className="note">{t.profileNote}</p>
      <div className="row-links">
        <button className="btn primary" disabled={status === 'saving'}>{t.save}</button>
        {status === 'saved' && <span className="ok">{t.saved}</span>}
        {status && status !== 'saved' && status !== 'saving' && <span className="err">{status}</span>}
      </div>
    </form>
  );
}
