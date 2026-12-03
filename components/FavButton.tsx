'use client';
import { toggleFavorite, useFavorites } from './favorites';
import { useDict } from './I18n';

const Star = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="m12 2 3 6.9 7.5.7-5.7 5 1.7 7.4L12 18.2 5.5 22l1.7-7.4-5.7-5L9 8.9z" />
  </svg>
);

export default function FavButton({ id, name, variant = 'icon' }: { id: string; name: string; variant?: 'icon' | 'label' }) {
  const on = useFavorites().includes(id);
  const t = useDict().card;
  if (variant === 'label') {
    return (
      <button className="btn ghost" aria-pressed={on} onClick={() => toggleFavorite(id)}>
        <Star /> <span>{on ? t.favorited : t.favorite}</span>
      </button>
    );
  }
  return (
    <button className="fav" aria-pressed={on} aria-label={t.favoriteAria(name)} onClick={() => toggleFavorite(id)}>
      <Star />
    </button>
  );
}
