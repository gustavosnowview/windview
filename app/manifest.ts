// Web app manifest (/manifest.webmanifest): lets phones install the site with the WindView icon,
// and is the same identity the App Store / Google Play apps use (mobile/).
import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'WindView',
    short_name: 'WindView',
    description: 'Wind forecast for kitesurf, windsurf and wingfoil spots worldwide.',
    start_url: '/',
    display: 'standalone',
    background_color: '#061318',
    theme_color: '#0C1E26',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
