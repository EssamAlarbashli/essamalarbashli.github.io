import type { NextConfig } from 'next';

// The site is served from the root of its address, which is set in site/lib/seo.ts.
const basePath = process.env.SITE_BASE_PATH ?? '';

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  assetPrefix: process.env.ASSET_PREFIX || undefined,
  env: { NEXT_PUBLIC_ASSET_BASE: process.env.NEXT_PUBLIC_ASSET_BASE ?? basePath },
};

export default config;
