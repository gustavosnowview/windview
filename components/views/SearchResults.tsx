'use client';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { SpotCard } from '@/components/bits';
import { useDict, useLang } from '@/components/I18n';
import { useAllSpots } from '@/components/useAllSpots';
import { norm, sorter } from '@/lib/conditions';
import { countryName } from '@/lib/i18n/format';
import { LOCALE_TAG } from '@/lib/i18n/locales';

const PAGE = 36;

export default function Results() {
  const lang = useLang();
  const t = useDict();
  const q = (useSearchParams().get('q') || '').trim();
  const all = useAllSpots();
  const [shown, setShown] = useState(PAGE);
  const list = useMemo(() => {
    if (all.status !== 'ok' || !q) return [];
    const n = norm(q);
    // Match the spot name, the area, and the country in this language, in English and in Portuguese.
    return all.views
      .filter((r) => norm(`${r.name} ${r.area} ${r.country} ${countryName(lang, r)} ${countryName('en', r)}`).includes(n))
      .sort(sorter('fame', LOCALE_TAG[lang]));
  }, [all, q, lang]);

  return (
    <>
      <section className="wrap block">
        <div>
          <div className="eyebrow">{t.search.eyebrow}</div>
          <h2>{all.status === 'loading' ? t.common.searching : t.search.results(list.length, q)}</h2>
        </div>
      </section>
      <section className="wrap" style={{ paddingTop: 18 }}>
        {all.status === 'error' ? (
          <div className="empty">{t.common.loadError}</div>
        ) : (
          <div className="grid">
            {all.status === 'ok' && !list.length ? (
              <div className="empty">{t.search.empty}</div>
            ) : list.slice(0, shown).map((r) => <SpotCard key={r.id} r={r} lang={lang} />)}
          </div>
        )}
        <div className="pager">
          {list.length > shown && <button className="btn ghost" onClick={() => setShown(shown + PAGE)}>{t.browser.showMorePlain}</button>}
        </div>
      </section>
    </>
  );
}
