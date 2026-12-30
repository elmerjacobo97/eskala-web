import { fileURLToPath } from 'node:url'

import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    // A stray lockfile in a parent directory makes Next infer the wrong root.
    root: fileURLToPath(new URL('.', import.meta.url)),
  },
  images: {
    // Project covers are screenshots: small text needs less compression.
    qualities: [75, 90],
  },
  async redirects() {
    return [
      // The previous site served the blog, Spanish only, under `/articles`.
      {
        source: '/articles/:path*',
        destination: '/es/blog/:path*',
        permanent: true,
      },
      // The Eskala Sweep guide was published when the tool was called cmac.
      {
        source: '/:locale(es|en)/resources/cmac-cheatsheet/:path*',
        destination: '/:locale/resources/sweep-cheatsheet/:path*',
        permanent: true,
      },
      {
        source: '/resources/cmac-cheatsheet',
        destination: '/resources/sweep-cheatsheet',
        permanent: true,
      },
      {
        source: '/resources/cmac-cheatsheet.pdf',
        destination: '/resources/sweep-cheatsheet.pdf',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ]
  },
  // The newsletter cron is a dynamic route that reads the MDX files at runtime;
  // without this Vercel would not ship them with that function.
  outputFileTracingIncludes: {
    '/api/cron/newsletter': ['./content/blog/**/*'],
  },
  experimental: {
    // The root layout is `[locale]`, so invalid locale paths can throw
    // `notFound()` before that segment's `not-found.tsx` is mounted.
    globalNotFound: true,
    serverActions: {
      // A text contact form never needs the 1 MB default.
      bodySizeLimit: '64kb',
    },
  },
}

export default nextConfig
