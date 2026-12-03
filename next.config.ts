import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Link-preview images read the Archivo fonts from disk (lib/og-logo.tsx); ship them with those routes.
  outputFileTracingIncludes: {
    '/**/opengraph-image': ['./assets/fonts/**'],
  },
};

export default nextConfig;
