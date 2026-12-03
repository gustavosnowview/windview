import Link from 'next/link';
import type React from 'react';
import FavButton from './FavButton';
import { moodOf, streakSpeed, WIND_SCALE, windColor, type Mood } from '@/lib/scene';
import { compassOf } from '@/lib/conditions';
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

/** Small colored weather icon for the panel corner. */
export function WeatherIcon({ mood }: { mood: Mood }) {
  const line = { strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const cloud = (fill: string) => (
    <path d="M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.1 11 3.5 3.5 0 0 0 7 18z" fill={fill} stroke={fill} {...line} />
  );
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      {mood === 'sun' && (
        <>
          <circle cx="12" cy="12" r="5" fill="#FFC83D" />
          <path d="M12 1.5v2.6M12 19.9v2.6M1.5 12h2.6M19.9 12h2.6M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" stroke="#FFC83D" {...line} />
        </>
      )}
      {mood === 'night' && <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="#FFE7A3" />}
      {mood === 'cloud' && cloud('#F1F5F9')}
      {mood === 'fog' && <path d="M4 8h16M3 12h18M5 16h14M7 20h10" stroke="#D5DEE6" {...line} />}
      {mood === 'rain' && (
        <g transform="translate(0 -2)">
          {cloud('#E2E8F0')}
          <path d="M8.5 20.5l-1 2.5M12.5 20.5l-1 2.5M16.5 20.5l-1 2.5" stroke="#5CB8FF" {...line} />
        </g>
      )}
      {mood === 'storm' && (
        <g transform="translate(0 -2)">
          {cloud('#B8C2CC')}
          <path d="M13 14.5 10 19.5h4l-2.5 5" fill="none" stroke="#FFD43B" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

/**
 * The spot panel: background colored by wind strength (see the legend), long wind lines moving
 * where the wind blows, a dial with the knots and a solid arrow, and the weather as an icon.
 * At night the panel is only darker; there are no stars or flakes that could read as snow.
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
    <div className={`lp m-${mood} ${big ? 'big' : ''}`} style={style}>
      {r.wind >= 5 && <i className="streaks" aria-hidden="true" />}
      <div className="dial" aria-hidden="true">
        <svg className="needle" viewBox="0 0 100 100" style={{ transform: `rotate(${r.dir + 180}deg)` }}>
          <path className="tip" d="M50 -6 L63 18 L50 12 L37 18 Z" />
        </svg>
        <span className="kn num">{Math.round(r.wind)}</span>
        <span className="u">{t.common.kn}</span>
      </div>
      <span className="dir-pill">{t.scene.windFrom(t.compassFull[compassOf(r.dir)])} · {deg(r.dir)}</span>
      <div className="osd" aria-hidden="true">
        <span className="tr num"><WeatherIcon mood={mood} />{r.time.slice(11, 16)}</span>
        <span className="bl num">{deg(r.temp)}C{big && r.sst != null ? ` · ${t.detail.water.toUpperCase()} ${deg(r.sst)}C` : ''}</span>
        {big && <span className="br">{t.wmo[r.code] || ''}</span>}
      </div>
    </div>
  );
}

/** Color key for the wind scale. */
export function WindLegend({ lang }: { lang: Locale }) {
  const t = getDict(lang);
  return (
    <div className="legend" aria-label={t.scale.title}>
      <span className="lg-title">{t.scale.title}</span>
      <ol>
        {WIND_SCALE.map((b, i) => (
          <li key={b.key} style={{ '--c': b.color } as React.CSSProperties}>
            <i aria-hidden="true" />
            <span className="lg-name">{t.scale[b.key]}</span>
            <span className="lg-kn num">{i === WIND_SCALE.length - 1 ? `${b.from}+` : `${b.from}–${WIND_SCALE[i + 1].from - 1}`}</span>
          </li>
        ))}
      </ol>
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
