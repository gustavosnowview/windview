import Link from 'next/link';
import type React from 'react';
import FavButton from './FavButton';
import { moodOf, streakSpeed, windColor } from '@/lib/scene';
import { getDict } from '@/lib/i18n/dict';
import { deg, dirName, kn, metres, place, qualityLabel } from '@/lib/i18n/format';
import { href, type Locale } from '@/lib/i18n/locales';
import type { SpotView } from '@/lib/types';

// These render on the server (pages) and inside client components (lists), so they take the
// language as a prop instead of reading context.

export function Pill({ r, lang }: { r: SpotView; lang: Locale }) {
  return (
    <span className={`pill q-${r.q}`}>
      <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><circle cx="4" cy="4" r="4" fill="currentColor" /></svg>
      {qualityLabel(lang, r)}
    </span>
  );
}

/** Country flag (SVG in public/flags). Decorative: the country name always sits next to it. */
export function Flag({ cc, size = 20 }: { cc: string; size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny static SVGs; next/image adds nothing here
    <img className="flag" src={`/flags/${cc.toLowerCase()}.svg`} alt="" width={size} height={Math.round((size * 2) / 3)} loading="lazy" decoding="async" />
  );
}

export function IconBadge({ r, lang }: { r: Pick<SpotView, 'fame'>; lang: Locale }) {
  if (r.fame !== 1) return null;
  return <span className="icon-badge">★ {getDict(lang).common.icon}</span>;
}

export function Season({ r, lang }: { r: SpotView; lang: Locale }) {
  const t = getDict(lang).common;
  return <span className={`season ${r.inSeason ? '' : 'off'}`}>{r.inSeason ? t.inSeason : t.offSeason}</span>;
}

/** Arrow pointing where the wind goes (it blows FROM `dir`). */
export function Arrow({ dir, size = 14 }: { dir: number; size?: number }) {
  return (
    <svg className="arrow" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ transform: `rotate(${dir + 180}deg)` }}>
      <path d="M12 2 19 20l-7-4-7 4z" fill="currentColor" />
    </svg>
  );
}

/**
 * The spot panel: sea colored by wind strength, streaks blowing in the wind's direction at a speed
 * that follows the wind, a dial with the knots, and the current weather drawn over it in CSS.
 */
export function Scene({ r, lang, big = false }: { r: SpotView; lang: Locale; big?: boolean }) {
  const t = getDict(lang);
  const mood = moodOf(r);
  const style = {
    '--panel': windColor(r.wind),
    '--blow': `${r.dir + 90}deg`,
    '--streak': `${streakSpeed(r.wind)}s`,
  } as React.CSSProperties;
  return (
    <div className={`lp fx-${mood} ${big ? 'big' : ''}`} style={style}>
      <i className="fx fx-a" aria-hidden="true" />
      <i className="fx fx-b" aria-hidden="true" />
      {r.wind >= 5 && <i className="streaks" aria-hidden="true" />}
      <svg className="sea" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 22 Q25 12 50 22 T100 22 T150 22 T200 22 T250 22 T300 22 T350 22 T400 22 V40 H0z" />
        <path d="M0 30 Q25 22 50 30 T100 30 T150 30 T200 30 T250 30 T300 30 T350 30 T400 30 V40 H0z" />
      </svg>
      <div className="dial">
        <svg viewBox="0 0 24 24" aria-hidden="true" style={{ transform: `rotate(${r.dir + 180}deg)` }}>
          <path d="M12 1.5 17.5 21 12 17.6 6.5 21z" />
        </svg>
        <span className="kn num">{Math.round(r.wind)}</span>
        <span className="u">{t.common.kn} · {dirName(lang, r.dir)}</span>
      </div>
      <div className="osd" aria-hidden="true">
        <span className="tr num">{r.time.slice(11, 16)} {t.scene.local}</span>
        <span className="bl num">{deg(r.temp)}C{r.sst != null ? ` · ${t.detail.water.toUpperCase()} ${deg(r.sst)}C` : ''}</span>
        {big && <span className="br">{t.wmo[r.code] || ''}</span>}
      </div>
    </div>
  );
}

export function SpotCard({ r, lang }: { r: SpotView; lang: Locale }) {
  const t = getDict(lang);
  return (
    <article className={`card ${r.isDay ? '' : 'off'}`}>
      <Link className="stretch" href={href(lang, { kind: 'spot', id: r.id })} prefetch={false}><span>{t.card.open(r.name)}</span></Link>
      <FavButton id={r.id} name={r.name} />
      <Scene r={r} lang={lang} />
      <div className="body">
        <div className="row1">
          <div><h3>{r.name}</h3><div className="ctry"><Flag cc={r.cc} />{place(lang, r)}</div><IconBadge r={r} lang={lang} /></div>
          <Pill r={r} lang={lang} />
        </div>
        <div className="stats">
          <div className="stat"><div className="k">{t.card.gust}</div><div className="v">{kn(lang, r.gust)}</div></div>
          <div className="stat">
            <div className="k">{r.tide ? t.card.tide : t.card.waves}</div>
            <div className="v">
              {r.tide ? <>{r.tide.rising ? '↑' : '↓'} {metres(lang, r.tide.now)}</> : r.wave != null ? (r.wave < 0.3 ? t.card.flat : metres(lang, r.wave)) : '—'}
            </div>
          </div>
          <div className="stat"><div className="k">3d</div><div className="v">{r.fcstHours} h</div></div>
        </div>
        <div className="foot"><Season r={r} lang={lang} /><span className="num">{t.home.score(r.score)}</span></div>
      </div>
    </article>
  );
}

export function Podium({ list, lang }: { list: SpotView[]; lang: Locale }) {
  const t = getDict(lang);
  return (
    <div className="podium-list">
      {list.map((r, i) => (
        <Link className="pod" href={href(lang, { kind: 'spot', id: r.id })} key={r.id}>
          <span className="rank">{i + 1}</span>
          <span>
            <div className="n">{r.name}</div>
            <div className="c"><Flag cc={r.cc} size={16} />{place(lang, r)}</div>
            <div className="why num"><Arrow dir={r.dir} size={12} /> {kn(lang, r.wind)} {dirName(lang, r.dir)} · {t.card.gust.toLowerCase()} {Math.round(r.gust)}</div>
          </span>
          <span className={`pill q-${r.q} num`}>{r.score}</span>
        </Link>
      ))}
    </div>
  );
}
