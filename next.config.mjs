/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  // GitHub Pages project site is served under /sonora-music-academy/
  basePath: '/sonora-music-academy',
  assetPrefix: '/sonora-music-academy',
  env: {
    // Single source for runtime path prefixing (layout manifest/icons/SW, audio worklet)
    NEXT_PUBLIC_BASE_PATH: '/sonora-music-academy',
  },
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
