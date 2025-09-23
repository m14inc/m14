/** @type {import('next').NextConfig} */

const isProd = process.env.NODE_ENV === 'production';

const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true, // disable Next.js image optimization for static hosting
  },
  assetPrefix: isProd ? '' : '',
  basePath: isProd ? '' : '',
  // assetPrefix: isProd ? '/m14' : '',
  // basePath: isProd ? '/m14' : '',
  output: 'export', // static export
  trailingSlash: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
}

export default nextConfig
