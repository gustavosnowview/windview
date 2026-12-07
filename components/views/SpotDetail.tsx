import { Suspense } from 'react';
import type React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import FavButton from '@/components/FavButton';
import LocalPartners from '@/components/Partners';
import { ShareWhatsApp } from '@/components/Share';
import Updated from '@/components/Updated';
import { AlertBell, GearAdvice, LockedDays } from '@/components/account/Hooks';
import { Arrow, Flag, IconBadge, Pill, Scene, Season, WindLegend } from '@/components/bits';
import { compassOf } from '@/lib/conditions';
import { kiteSize } from '@/lib/conditions';
import { windColor } from '@/lib/scene';
import { getSpot, SITE_URL } from '@/lib/spots';
import { getDict } from '@/lib/i18n/dict';
import { countryName, dayName, deg, explain, kn, metres, num, place, seasonLabel } from '@/lib/i18n/format';
import { href, type Locale } from '@/lib/i18n/locales';
import { alternates } from '@/lib/i18n/server';
import { getSpotForecast } from '@/lib/weather';
import { summarize } from '@/lib/summary';
import type { Hour } from '@/lib/types';

export function spotMetadata(lang: Locale, id: string): Metadata {
  const r = getSpot(id);
  if (!r) return {};
  const t = getDict(lang).meta;
  return {
    title: t.spotTitle(r.name),
    description: t.spotDescription(r.name, countryName(lang, r)),
    alternates: alternates(lang, { kind: 'spot', id: r.id }),
  };
}

export default function SpotPageView({ lang, id }: { lang: Locale; id: string }) {
  return (
    <Suspense fallback={<div className="wrap loading">{getDict(lang).common.loadingSpot}</div>}>
      <SpotDetail lang={lang} id={id} />
    </Suspense>
  );
}

/** Hours where the tide turns: the high (cheia) and low (baixa) water in the hourly sea level. */
function tideTurns(hours: Hour[]) {
  const out = new Map<number, 'high' | 'low'>();
  for (let i = 1; i < hours.length - 1; i++) {
    const a = hours[i - 1][8], b = hours[i][8], c = hours[i + 1][8];
    if (a == null || b == null || c == null) continue;
    if (b > a && b >= c) out.set(i, 'high');
    else if (b < a && b <= c) out.set(i, 'low');
  }
  return out;
}

/** Sea level over the next hours, with the current moment at the left edge. */
function TideChart({ hours }: { hours: Hour[] }) {
  const pts = hours.map((h, i) => [i, h[8]] as const).filter((p): p is readonly [number, number] => p[1] != null);
  if (pts.length < 4) return null;
  const W = 480, H = 84, pad = 6;
  const lo = Math.min(...pts.map((p) => p[1])), hi = Math.max(...pts.map((p) => p[1]));
  const x = (i: number) => (i / (hours.length - 1)) * W;
  const y = (v: number) => pad + (1 - (v - lo) / Math.max(hi - lo, 0.01)) * (H - pad * 2);
  const line = pts.map((p, k) => `${k ? 'L' : 'M'}${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join(' ');
  return (
    <svg className="tidechart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      {hours.map((h, i) => (!h[6] ? <rect key={i} x={x(i) - W / hours.length / 2} y={0} width={W / hours.length + 0.5} height={H} className="nightband" /> : null))}
      <path d={`${line} L${x(pts[pts.length - 1][0])} ${H} L${x(pts[0][0])} ${H}z`} className="area" />
      <path d={line} className="line" />
      {[...tideTurns(hours)].map(([i, k]) => <circle key={i} cx={x(i)} cy={y(hours[i][8] as number)} r="4.5" className={`turn ${k}`} />)}
      <circle cx={x(pts[0][0])} cy={y(pts[0][1])} r="4" className="dot" />
    </svg>
  );
}

async function SpotDetail({ lang, id }: { lang: Locale; id: string }) {
  if (!getSpot(id)) notFound();
  const t = getDict(lang);
  const data = await getSpotForecast(id);
  if (!data) return <div className="wrap loading">{t.detail.unavailable}</div>;
  const { fetchedAt, view: r, hours } = data;
  const contHref = href(lang, { kind: 'continent', id: r.cont });
  const size = kiteSize(r.wind);
  const maxRide = Math.max(1, ...r.days.map((d) => d[5]));
  const osm = `https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lon}#map=14/${r.lat}/${r.lon}`;
  const hasWaves = hours.some((h) => h[7] != null);
  const hasRain = hours.some((h) => h[9] != null);
  const turns = tideTurns(hours);
  const sum = summarize(hours, r.days, r.time);
  const dirName = (d: number) => t.compassFull[compassOf(d)];
  const summary = [
    t.detail.sumNow(r.name, kn(lang, r.wind), dirName(r.dir), kn(lang, r.gust)),
    sum.today ? t.detail.sumToday(sum.today.from, sum.today.to, kn(lang, sum.today.peak))
      : sum.todayPeak != null ? t.detail.sumTodayLight(kn(lang, sum.todayPeak)) : null,
    sum.tomorrow ? t.detail.sumTomorrow(kn(lang, sum.tomorrow.wind), dirName(sum.tomorrow.dir), sum.tomorrow.ride) : null,
  ].filter(Boolean).join(lang === 'ja' ? '' : ' ');

  return (
    <section className="wrap detail">
      <nav className="crumbs" aria-label={t.detail.crumbsAria}>
        <Link href={contHref}>{t.continents[r.cont]}</Link><span aria-hidden="true">›</span>
        <Link className="with-flag" href={`${contHref}?c=${r.cc.toLowerCase()}`}><Flag cc={r.cc} size={16} />{countryName(lang, r)}</Link><span aria-hidden="true">›</span>
        <span>{r.name}</span>
      </nav>
      <div className="d-head">
        <div>
          <h1><span className="eyebrow h1-kicker">{t.detail.h1Kicker}</span>{r.name}</h1>
          <div className="meta">
            <IconBadge r={r} lang={lang} />
            <span className="with-flag"><Flag cc={r.cc} size={22} />{place(lang, r)}</span>
            <span>{r.sports.map((s) => t.sports[s]).join(' · ')}</span>
            <a className="num" href={osm} target="_blank" rel="noopener">{r.lat.toFixed(3)}°, {r.lon.toFixed(3)}°</a>
            <Season r={r} lang={lang} />
          </div>
          <p className="d-summary">{summary}</p>
        </div>
        <div className="d-actions">
          <ShareWhatsApp label={t.share.button} text={t.share.spot(r.name, `${kn(lang, r.wind)} · ${t.scene.windFrom(t.compassFull[compassOf(r.dir)])}`, `${SITE_URL}${href(lang, { kind: 'spot', id: r.id })}`)} />
          <FavButton id={r.id} name={r.name} variant="label" />
          <AlertBell spot={{ id: r.id, name: r.name }} />
        </div>
      </div>
      <div className="d-grid">
        <div className="col">
          <div className="d-cam">
            <Scene r={r} lang={lang} big />
            <div className="cam-bar">
              <WindLegend lang={lang} />
              <p>{t.detail.sceneNote(r.time.slice(11, 16))}</p>
              <a className="btn" href={osm} target="_blank" rel="noopener">
                {t.detail.mapLink}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
              </a>
            </div>
          </div>
          <div className="panel">
            <h3>{t.detail.hoursTitle}</h3>
            <div className="hours" role="table" aria-label={t.detail.hoursTitle}>
              <div className="hrow lab" role="row">
                <span role="rowheader" />
                <span role="rowheader">{t.detail.hourWind}</span>
                <span role="rowheader">{t.detail.hourGust}</span>
                {hasWaves && <span role="rowheader">{t.detail.hourWave}</span>}
                {r.tide && <span role="rowheader">{t.detail.hourTide}</span>}
                {hasRain && <span role="rowheader">{t.detail.hourRain}</span>}
              </div>
              {hours.map((h, i) => (
                <div className={`hrow ${h[6] ? '' : 'dark'}`} role="row" key={i} style={{ '--c': windColor(h[1]) } as React.CSSProperties}>
                  <span className="hh num" role="cell">{h[0]}h</span>
                  <span className="hw num" role="cell"><Arrow dir={h[3]} size={11} />{Math.round(h[1])}</span>
                  <span className="num" role="cell">{Math.round(h[2])}</span>
                  {hasWaves && <span className="hw num" role="cell">{h[11] != null && h[7] != null && <Arrow dir={h[11]} size={11} />}{h[7] != null ? num(lang, h[7], 1) : '—'}</span>}
                  {r.tide && <span className={`num tidecell ${turns.get(i) ?? ''}`} role="cell" title={turns.has(i) ? (turns.get(i) === 'high' ? t.detail.tideHigh : t.detail.tideLow) : undefined}>{h[8] != null ? num(lang, h[8], 1) : '—'}</span>}
                  {hasRain && (
                    <span className={`num rain ${(h[9] ?? 0) >= 0.1 ? 'wet' : ''}`} role="cell" style={{ '--rain': (h[10] ?? 0) / 100 } as React.CSSProperties} title={h[10] != null ? t.detail.rainChance(`${h[10]}%`) : undefined}>
                      {h[9] == null ? '—' : h[9] < 0.1 ? '0' : num(lang, h[9], 1)}
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="note" style={{ marginTop: 8 }}>{t.detail.hoursNote} ({t.common.kn}{hasWaves ? ', m' : ''}{hasRain ? ', mm' : ''})</p>
          </div>
          <div className="panel">
            <h3>{t.detail.daysTitle}</h3>
            <div className="days">
              {r.days.map((d, i) => (
                <div className={`day ${i === 0 && d[0] === r.time.slice(5, 10) ? 'today' : ''}`} key={d[0]}>
                  <span className="dn">{dayName(lang, d[0], i, r.time)}</span>
                  <span className="sn" style={{ color: windColor(d[1]) }}><Arrow dir={d[3]} size={12} /> {kn(lang, d[1])}</span>
                  <span className="tt">{t.card.gust.toLowerCase()} {Math.round(d[2])}</span>
                  <span style={{ fontSize: 12 }}>{t.wmo[d[4]] || '—'}</span>
                  <span className="rh">{t.detail.rideHours(d[5])}</span>
                </div>
              ))}
            </div>
            <div className="ridebars" aria-hidden="true">
              {r.days.map((d) => <div key={d[0]} style={{ height: `${Math.max(3, (d[5] / maxRide) * 100)}%` }} />)}
            </div>
            <p className="note" style={{ marginTop: 8 }}>{t.detail.daysNote}</p>
            <LockedDays />
          </div>
        </div>
        <div className="col">
          <div className="panel">
            <h3>{t.detail.nowTitle}</h3>
            <div className="now">
              <div className="big">
                <span className="temp" style={{ color: windColor(r.wind) }}>{Math.round(r.wind)}<small> {t.common.kn}</small></span>
                <span>
                  <div className="desc"><Arrow dir={r.dir} /> {t.scene.windFrom(t.compassFull[compassOf(r.dir)])} ({deg(r.dir)})</div>
                  <div className="feels">{t.detail.gusts(kn(lang, r.gust))} · {t.detail.dirFit[r.dirFit]}</div>
                  {r.windLo != null && r.windHi != null && r.windHi > r.windLo && <div className="feels">{t.detail.spread(String(r.windLo), String(r.windHi))}</div>}
                </span>
              </div>
              <div className="stat"><div className="k">{t.detail.kiteSize}</div><div className="v">{size ? `${size} m²` : '—'}</div></div>
              <div className="stat"><div className="k">{t.detail.waves}</div><div className="v">{r.wave != null ? (r.wave < 0.3 ? t.detail.flat : t.detail.wavesValue(metres(lang, r.wave), r.period ? `${Math.round(r.period)} s` : '—')) : '—'}</div>{r.wave != null && r.wave >= 0.3 && r.waveDir != null && <div className="sub"><Arrow dir={r.waveDir} size={11} /> {t.detail.from(t.compass[compassOf(r.waveDir)])}</div>}</div>
              <div className="stat"><div className="k">{t.detail.air}</div><div className="v">{deg(r.temp)}C · {t.wmo[r.code] || '—'}</div></div>
              <div className="stat"><div className="k">{t.detail.water}</div><div className="v">{r.sst != null ? `${deg(r.sst)}C` : '—'}</div></div>
            </div>
            <p className="note" style={{ marginTop: 12 }}>{t.detail.kiteSizeNote}</p>
            <GearAdvice wind={r.wind} />
            <p className="note" style={{ marginTop: 6 }}><Updated at={fetchedAt} lang={lang} /></p>
          </div>
          <div className={`panel q-${r.q}`}>
            <h3 style={{ color: 'var(--ink)' }}>{t.detail.scoreTitle}</h3>
            <div className="score">
              <span className="temp num" style={{ fontSize: 40 }}>{r.score}</span>
              <span className="bar"><i style={{ width: `${r.score}%` }} /></span>
              <Pill r={r} lang={lang} />
            </div>
            <p className="note" style={{ marginTop: 10 }}>{explain(lang, r)}</p>
          </div>
          <div className="panel">
            <h3>{t.detail.tideTitle}</h3>
            {r.tide ? (
              <>
                <div className="tide-now">
                  <span className="temp num">{r.tide.rising ? '↑' : '↓'} {metres(lang, r.tide.now)}</span>
                  <span className="feels">{r.tide.rising ? t.detail.tideRising : t.detail.tideFalling}<br />{t.detail.tideRange(metres(lang, r.tide.range))}</span>
                </div>
                <TideChart hours={hours} />
                <ul className="tides">
                  {r.tide.next.map((e) => (
                    <li key={e.k + e.time} className={e.k}><span>{e.k === 'high' ? t.detail.tideHigh : t.detail.tideLow}</span><b className="num">{e.time}</b><span className="num">{metres(lang, e.h)}</span></li>
                  ))}
                </ul>
                <p className="note" style={{ marginTop: 10 }}>{t.detail.tideNote}</p>
              </>
            ) : <p className="note">{t.detail.noTide}</p>}
          </div>
          <div className="panel">
            <h3>{t.detail.aboutTitle}</h3>
            <dl className="about">
              <dt>{t.detail.goodDirs}</dt><dd>{r.dirs.length ? r.dirs.map((d) => t.compass[d]).join(', ') : '—'}</dd>
              <dt>{t.detail.season}</dt><dd>{seasonLabel(lang, r.season)}</dd>
              <dt>{t.detail.waterType}</dt><dd>{t.water[r.water]}</dd>
              <dt>{t.detail.sports}</dt><dd>{r.sports.map((s) => t.sports[s]).join(', ')}</dd>
              <dt>{t.detail.level}</dt><dd>{t.level[r.level]}</dd>
            </dl>
          </div>
        </div>
      </div>
      <LocalPartners spotId={r.id} spotName={r.name} lang={lang} />
    </section>
  );
}
