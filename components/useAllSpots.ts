'use client';
import { useEffect, useState } from 'react';
import type { SpotView } from '@/lib/types';

type State = { status: 'loading' } | { status: 'error' } | { status: 'ok'; views: SpotView[] };

let memo: Promise<SpotView[]> | null = null;

/** Loads every spot with conditions once per page session. */
export function useAllSpots(): State {
  const [state, setState] = useState<State>({ status: 'loading' });
  useEffect(() => {
    memo ??= fetch('/api/spots').then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((j) => j.views as SpotView[]);
    let live = true;
    memo.then((views) => live && setState({ status: 'ok', views }))
      .catch(() => { memo = null; if (live) setState({ status: 'error' }); });
    return () => { live = false; };
  }, []);
  return state;
}
