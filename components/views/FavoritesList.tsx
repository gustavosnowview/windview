'use client';
import SpotBrowser from '@/components/SpotBrowser';
import { useFavorites } from '@/components/favorites';
import { useDict } from '@/components/I18n';
import { useAllSpots } from '@/components/useAllSpots';

export default function Favorites() {
  const t = useDict();
  const favs = useFavorites();
  const all = useAllSpots();
  if (all.status === 'loading') return <div className="loading">{t.common.loading}</div>;
  if (all.status === 'error') return <div className="empty">{t.common.loadError}</div>;
  const list = all.views.filter((r) => favs.includes(r.id));
  return <SpotBrowser spots={list} emptyText={t.favorites.empty} />;
}
