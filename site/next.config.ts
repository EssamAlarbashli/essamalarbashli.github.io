import type { NextConfig } from 'next';

// The site is served from https://nightraven20x.github.io/essam-portfolio/
const production = process.env.NODE_ENV === 'production';
const basePath = process.env.SITE_BASE_PATH ?? (production ? '/essam-portfolio' : '');

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  assetPrefix: process.env.ASSET_PREFIX || undefined,
  env: { NEXT_PUBLIC_ASSET_BASE: process.env.NEXT_PUBLIC_ASSET_BASE ?? basePath },
};

export default config;
