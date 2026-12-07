import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Link-preview images read the Archivo fonts from disk (lib/og-logo.tsx); ship them with those routes.
  outputFileTracingIncludes: {
    '/**/opengraph-image': ['./assets/fonts/**'],
  },
  // The widget (/embed/<spot>) is meant to sit in an <iframe> on other sites; the rest of the site
  // keeps the browser defaults.
  async headers() {
    return [{ source: '/embed/:path*', headers: [{ key: 'Content-Security-Policy', value: 'frame-ancestors *' }] }];
  },
};

export default nextConfig;
