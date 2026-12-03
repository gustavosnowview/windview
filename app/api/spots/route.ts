import { getViews } from '@/lib/weather';

/** All spots with current conditions. Used by the site's client pages (search, favourites). */
export async function GET() {
  const { fetchedAt, views } = await getViews();
  return Response.json(
    { fetchedAt, views },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600', 'Access-Control-Allow-Origin': '*' } },
  );
}
