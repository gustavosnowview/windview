'use client';
// Country chips, sort and "show more" paging for a list of spots. The chosen country lives in ?c=
// (ISO country code, the same in every language) so a filtered list can be linked to.
import { useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Flag, SpotCard } from './bits';
import { useDict, useLang } from './I18n';
import { sorter, type SortKey } from '@/lib/conditions';
import { countryName } from '@/lib/i18n/format';
import { LOCALE_TAG } from '@/lib/i18n/locales';
import type { SpotView } from '@/lib/types';

const PAGE = 36;
const VISIBLE_CHIPS = 10;

export default function SpotBrowser({ spots, emptyText }: { spots: SpotView[]; emptyText?: string }) {
  const lang = useLang();
  const t = useDict().browser;
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const country = (params.get('c') || 'all').toUpperCase();
  const [sort, setSort] = useState<SortKey>('fame');
  const [shown, setShown] = useState(PAGE);
  const [chipsOpen, setChipsOpen] = useState(country !== 'ALL');

  const countries = useMemo(() => {
    const by: Record<string, { n: number; name: string }> = {};
    spots.forEach((r) => { by[r.cc] ??= { n: 0, name: countryName(lang, r) }; by[r.cc].n++; });
    return Object.entries(by).sort((a, b) => b[1].n - a[1].n);
  }, [spots, lang]);

  const list = useMemo(
    () => (country === 'ALL' ? spots : spots.filter((r) => r.cc === country)).slice().sort(sorter(sort, LOCALE_TAG[lang])),
    [spots, country, sort, lang],
  );

  const pick = (cc: string) => {
    setShown(PAGE);
    const q = new URLSearchParams(params.toString());
    if (cc === 'ALL') q.delete('c'); else q.set('c', cc.toLowerCase());
    const qs = q.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <>
      <div className="filters">
        {countries.length > 1 && (
          <div className="chips" role="toolbar" aria-label={t.filterAria}>
            <button className="chip" aria-pressed={country === 'ALL'} onClick={() => pick('ALL')}>
              {t.all}<span className="ct">{spots.length}</span>
            </button>
            {countries.map(([cc, c], i) =>
              chipsOpen || i < VISIBLE_CHIPS || cc === country ? (
                <button key={cc} className="chip" aria-pressed={country === cc} onClick={() => pick(cc)}>
                  <Flag cc={cc} size={18} />{c.name}<span className="ct">{c.n}</span>
                </button>
              ) : null,
            )}
            {countries.length > VISIBLE_CHIPS && (
              <button className="more-chips" onClick={() => setChipsOpen(!chipsOpen)}>
                {chipsOpen ? t.fewer : t.more(countries.length - VISIBLE_CHIPS)}
              </button>
            )}
          </div>
        )}
        <label className="sort" htmlFor="sort">
          {t.sort}
          <select id="sort" value={sort} onChange={(e) => { setSort(e.target.value as SortKey); setShown(PAGE); }}>
            <option value="fame">{t.sortFame}</option>
            <option value="score">{t.sortScore}</option>
            <option value="wind">{t.sortWind}</option>
            <option value="fcst">{t.sortFcst}</option>
            <option value="warm">{t.sortWarm}</option>
            <option value="name">{t.sortName}</option>
          </select>
        </label>
      </div>
      <p className="count-line num">{t.count(Math.min(shown, list.length), list.length)}</p>
      <div className="grid">
        {list.length ? list.slice(0, shown).map((r) => <SpotCard key={r.id} r={r} lang={lang} />) : <div className="empty">{emptyText || t.empty}</div>}
      </div>
      <div className="pager">
        {list.length > shown && (
          <button className="btn ghost" onClick={() => setShown(shown + PAGE)}>{t.showMore(Math.min(PAGE, list.length - shown))}</button>
        )}
      </div>
    </>
  );
}
