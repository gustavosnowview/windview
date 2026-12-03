import { notFound } from 'next/navigation';

// Internal page that proxy.ts serves for addresses that are not part of the site. Calling notFound()
// here (outside any Suspense boundary) makes Next.js render [lang]/not-found.tsx with HTTP status 404,
// including when the page is served from the prerender cache.
export default function NotFoundPage() {
  notFound();
}
