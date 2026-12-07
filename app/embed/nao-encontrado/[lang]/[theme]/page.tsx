import { notFound } from 'next/navigation';

// See layout.tsx: the box is drawn there; this only gives the response its 404 status.
export default function EmbedNotFoundPage() {
  notFound();
}
